import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MARKET_REGIMES } from '../data/marketData';
// Pre-allocated math helpers outside the render loop (zero GC)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 1.8, 0);
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const COLOR_BULL = new THREE.Color(0x10b981);
const COLOR_GOLD = new THREE.Color(0xf59e0b);
const COLOR_BEAR = new THREE.Color(0xef4444);
const COLOR_TILE_BASE = new THREE.Color(0x0b1019);
const COLOR_TILE_HIGHLIGHT = new THREE.Color(0x142235);
const CAMERA_KEYFRAMES = [
    { scroll: 0.0, pos: [10.5, 4.4, 13.8], lookAt: [0.5, 2.1, -0.5] },
    { scroll: 0.25, pos: [-8.5, 7.2, 12.4], lookAt: [0.0, 1.7, -1.0] },
    { scroll: 0.5, pos: [6.8, 3.3, 9.6], lookAt: [-1.2, 2.3, -1.2] },
    { scroll: 0.78, pos: [-11.8, 5.8, 10.5], lookAt: [0.0, 2.0, -0.5] },
    { scroll: 1.0, pos: [0.0, 4.9, 15.6], lookAt: [0.0, 2.1, -0.8] },
];
function detectSoftwareWebGL() {
    try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl)
            return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    }
    catch {
        return true;
    }
}
function createObsidianGridTexture(maxAnisotropy) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, size, size);
    // Fine architectural micro-grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let i = 0; i <= size; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(size, i);
        ctx.stroke();
    }
    // Major axis accents
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= size; i += 128) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, size);
        ctx.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);
    texture.anisotropy = maxAnisotropy;
    return texture;
}
function createRadialContactShadowTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}
export class QuantMarketScene {
    constructor(container, callbacks = {}) {
        this.reducedMotion = false;
        this.frameId = 0;
        this.disposed = false;
        this.clock = new THREE.Clock();
        // Dynamic state controlled by React UI & scroll
        this.targetScroll = 0;
        this.smoothScroll = 0;
        this.pointerX = 0;
        this.pointerY = 0;
        this.smoothPointerX = 0;
        this.smoothPointerY = 0;
        this.cinemaMode = false;
        this.regime = 'bull';
        this.timeScale = 1.0;
        this.simTime = 0;
        // Damped regime parameters
        this.curBullRatio = MARKET_REGIMES.bull.bullRatio;
        this.curWaveAmp = MARKET_REGIMES.bull.waveAmplitude;
        this.curWaveSpeed = MARKET_REGIMES.bull.waveSpeed;
        this.curCandleScale = MARKET_REGIMES.bull.candleHeightScale;
        this.curVolSkew = MARKET_REGIMES.bull.volatilitySkew;
        // Scene objects for updates & disposal
        this.disposables = [];
        this.candleMeta = [];
        this.plinthCoords = [];
        this.pulseNodes = [];
        this.particleSeeds = [];
        this.tick = () => {
            if (this.disposed)
                return;
            const delta = Math.min(this.clock.getDelta(), 0.1);
            const motionFactor = this.reducedMotion ? 0.08 : 1.0;
            this.simTime += delta * this.timeScale * motionFactor;
            const cfg = MARKET_REGIMES[this.regime];
            this.curBullRatio = THREE.MathUtils.damp(this.curBullRatio, cfg.bullRatio, 3.2, delta);
            this.curWaveAmp = THREE.MathUtils.damp(this.curWaveAmp, cfg.waveAmplitude, 3.2, delta);
            this.curWaveSpeed = THREE.MathUtils.damp(this.curWaveSpeed, cfg.waveSpeed, 3.2, delta);
            this.curCandleScale = THREE.MathUtils.damp(this.curCandleScale, cfg.candleHeightScale, 3.2, delta);
            this.curVolSkew = THREE.MathUtils.damp(this.curVolSkew, cfg.volatilitySkew, 3.2, delta);
            _color.setHex(cfg.accentHex);
            this.accentLight.color.lerp(_color, 1 - Math.exp(-3.5 * delta));
            this.updateCandlesticks(this.simTime);
            this.updatePlinthGrid(this.simTime);
            this.updateVolatilitySurface(this.simTime);
            this.updatePulseNodes(this.simTime);
            this.updateAmbientParticles(this.simTime);
            this.updateCamera(delta);
            this.renderer.render(this.scene, this.camera);
            if (this.isSoftwareGl) {
                this.afterDraw(this.tick);
            }
            else {
                this.frameId = requestAnimationFrame(this.tick);
            }
        };
        this.handlePointerMove = (e) => {
            this.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
            this.pointerY = -(e.clientY / window.innerHeight - 0.5) * 2;
        };
        this.handleResize = () => {
            if (this.disposed)
                return;
            const w = this.container.clientWidth || window.innerWidth;
            const h = this.container.clientHeight || window.innerHeight;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
            this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        };
        this.handleContextLost = (e) => {
            e.preventDefault();
            cancelAnimationFrame(this.frameId);
            clearTimeout(this.frameId);
            this.callbacks.onContextLost?.();
        };
        this.handleContextRestored = () => {
            this.callbacks.onContextRestored?.();
            this.startLoop();
        };
        this.container = container;
        this.callbacks = callbacks;
        this.isSoftwareGl = detectSoftwareWebGL();
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x07090d);
        this.scene.fog = new THREE.FogExp2(0x07090d, 0.025);
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
        this.camera.position.set(...CAMERA_KEYFRAMES[0].pos);
        this.camera.lookAt(_currentLookAt);
        this.renderer = new THREE.WebGLRenderer({
            antialias: !this.isSoftwareGl,
            powerPreference: 'high-performance',
        });
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;
        this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(width, height);
        this.renderer.shadowMap.enabled = !this.isSoftwareGl;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        const canvas = this.renderer.domElement;
        canvas.style.display = 'block';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        container.appendChild(canvas);
        // Mandatory studio environment map via RoomEnvironment on all devices
        this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
        const roomEnv = new RoomEnvironment();
        this.envRenderTarget = this.pmremGenerator.fromScene(roomEnv, 0.04);
        this.scene.environment = this.envRenderTarget.texture;
        roomEnv.dispose();
        // OrbitControls for Cinema 3D Inspection Mode
        this.controls = new OrbitControls(this.camera, canvas);
        this.controls.enabled = false;
        this.controls.enableDamping = !this.isSoftwareGl;
        this.controls.dampingFactor = 0.06;
        this.controls.minDistance = 6;
        this.controls.maxDistance = 26;
        this.controls.maxPolarAngle = Math.PI * 0.47;
        this.controls.target.copy(_currentLookAt);
        this.setupLighting();
        this.buildEnvironmentFloor();
        this.buildObsidianPlinthGrid();
        this.buildCandlestickSkyline();
        this.buildVolatilitySurface();
        this.buildEquityRibbons();
        this.buildAmbientLiquidityNodes();
        if (!this.isSoftwareGl) {
            this.renderer.compile(this.scene, this.camera);
        }
        canvas.addEventListener('webglcontextlost', this.handleContextLost);
        canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
        window.addEventListener('resize', this.handleResize);
        window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
        this.startLoop();
    }
    setupLighting() {
        // Warm directional key light
        const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.5);
        keyLight.position.set(10, 16, 11);
        keyLight.castShadow = !this.isSoftwareGl;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 42;
        const d = 13;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
        this.scene.add(keyLight);
        // Cool sky/ground hemisphere fill
        const hemiLight = new THREE.HemisphereLight(0x7aa2f7, 0x090c14, 0.85);
        this.scene.add(hemiLight);
        // Emerald rim light from behind skyline
        const rimLight = new THREE.DirectionalLight(0x10b981, 1.4);
        rimLight.position.set(-10, 8, -12);
        this.scene.add(rimLight);
        // Sovereign gold focal point light
        this.accentLight = new THREE.PointLight(0xf59e0b, 3.2, 28, 1.6);
        this.accentLight.position.set(2.5, 5.5, 2.0);
        this.scene.add(this.accentLight);
    }
    buildEnvironmentFloor() {
        const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
        const gridTex = createObsidianGridTexture(maxAniso);
        this.disposables.push(gridTex);
        const floorGeo = new THREE.PlaneGeometry(110, 110);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x080b12,
            map: gridTex,
            roughness: 0.38,
            metalness: 0.65,
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.04;
        floor.receiveShadow = !this.isSoftwareGl;
        this.scene.add(floor);
        this.disposables.push(floorGeo, floorMat);
        // Soft radial contact shadow directly beneath the candlestick monolith cluster
        const shadowTex = createRadialContactShadowTexture();
        const shadowGeo = new THREE.PlaneGeometry(24, 18);
        const shadowMat = new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
        });
        const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = -0.015;
        this.scene.add(shadowPlane);
        this.disposables.push(shadowTex, shadowGeo, shadowMat);
    }
    buildObsidianPlinthGrid() {
        const cols = 16;
        const rows = 10;
        const count = cols * rows;
        const tileGeo = new THREE.BoxGeometry(0.92, 0.24, 0.92);
        const tileMat = new THREE.MeshPhysicalMaterial({
            color: 0x0d131f,
            roughness: 0.16,
            metalness: 0.78,
            clearcoat: 0.85,
            clearcoatRoughness: 0.12,
        });
        this.plinthMesh = new THREE.InstancedMesh(tileGeo, tileMat, count);
        this.plinthMesh.receiveShadow = !this.isSoftwareGl;
        this.plinthMesh.frustumCulled = false;
        let idx = 0;
        for (let ix = 0; ix < cols; ix++) {
            for (let iz = 0; iz < rows; iz++) {
                const x = (ix - (cols - 1) / 2) * 1.08;
                const z = (iz - (rows - 1) / 2) * 1.08;
                const phase = ix * 0.42 + iz * 0.65;
                this.plinthCoords.push({ x, z, phase });
                _dummy.position.set(x, 0.1, z);
                _dummy.scale.set(1, 1, 1);
                _dummy.updateMatrix();
                this.plinthMesh.setMatrixAt(idx, _dummy.matrix);
                this.plinthMesh.setColorAt(idx, COLOR_TILE_BASE);
                idx++;
            }
        }
        this.plinthMesh.instanceMatrix.needsUpdate = true;
        if (this.plinthMesh.instanceColor)
            this.plinthMesh.instanceColor.needsUpdate = true;
        this.plinthMesh.computeBoundingSphere();
        this.scene.add(this.plinthMesh);
        this.disposables.push(tileGeo, tileMat);
    }
    buildCandlestickSkyline() {
        const cols = 14;
        const rows = 7;
        const count = cols * rows;
        // 3 distinct silhouette parts per candlestick with >=0.25 roughness contrast:
        // Part 1: Main monolith body (roughness 0.42, metalness 0.72)
        const bodyGeo = new THREE.BoxGeometry(0.42, 1.0, 0.42);
        bodyGeo.translate(0, 0.5, 0); // bottom-center pivot
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.42,
            metalness: 0.72,
        });
        // Part 2: Machined titanium high/low wick (roughness 0.12, metalness 0.95)
        const wickGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.0, 8);
        wickGeo.translate(0, 0.5, 0);
        const wickMat = new THREE.MeshStandardMaterial({
            color: 0xdbeafe,
            roughness: 0.12,
            metalness: 0.95,
        });
        // Part 3: Equilibrium gold crown cap (roughness 0.14, metalness 0.96)
        const capGeo = new THREE.BoxGeometry(0.46, 0.06, 0.46);
        const capMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            roughness: 0.14,
            metalness: 0.96,
        });
        this.candleBodyMesh = new THREE.InstancedMesh(bodyGeo, bodyMat, count);
        this.candleWickMesh = new THREE.InstancedMesh(wickGeo, wickMat, count);
        this.candleCapMesh = new THREE.InstancedMesh(capGeo, capMat, count);
        this.candleBodyMesh.castShadow = !this.isSoftwareGl;
        this.candleBodyMesh.receiveShadow = !this.isSoftwareGl;
        this.candleBodyMesh.frustumCulled = false;
        this.candleWickMesh.frustumCulled = false;
        this.candleCapMesh.frustumCulled = false;
        for (let ix = 0; ix < cols; ix++) {
            for (let iz = 0; iz < rows; iz++) {
                const x = (ix - (cols - 1) / 2) * 1.12;
                const z = (iz - (rows - 1) / 2) * 1.18;
                // Architectural amphitheater arch: taller in center-back, stepped down toward front edges
                const radial = Math.hypot(x * 0.13, (z + 0.6) * 0.18);
                const baseHeight = Math.max(0.55, 3.6 - radial * 2.1 + Math.sin(ix * 0.7) * 0.65);
                const phase = ix * 0.55 + iz * 0.85;
                const randVal = ((ix * 17 + iz * 31) % 100) / 100;
                const wickExtra = 0.45 + randVal * 0.85;
                this.candleMeta.push({ x, z, phase, baseHeight, wickExtra, randVal });
            }
        }
        this.updateCandlesticks(0);
        this.candleBodyMesh.computeBoundingSphere();
        this.candleWickMesh.computeBoundingSphere();
        this.candleCapMesh.computeBoundingSphere();
        this.scene.add(this.candleBodyMesh);
        this.scene.add(this.candleWickMesh);
        this.scene.add(this.candleCapMesh);
        this.disposables.push(bodyGeo, bodyMat, wickGeo, wickMat, capGeo, capMat);
    }
    buildVolatilitySurface() {
        this.volSurfaceGeo = new THREE.PlaneGeometry(20, 11, 40, 22);
        this.volSurfaceGeo.rotateX(-Math.PI / 2);
        this.volBasePositions = new Float32Array(this.volSurfaceGeo.attributes.position.array);
        const surfaceMat = new THREE.MeshPhysicalMaterial({
            color: 0x0f2922,
            emissive: 0x062019,
            emissiveIntensity: 0.6,
            roughness: 0.25,
            metalness: 0.45,
            transparent: true,
            opacity: 0.34,
            side: THREE.DoubleSide,
            depthWrite: false,
        });
        const surfaceMesh = new THREE.Mesh(this.volSurfaceGeo, surfaceMat);
        surfaceMesh.position.set(0, 3.35, -3.2);
        this.scene.add(surfaceMesh);
        // Wireframe lattice contour above surface
        this.volWireGeo = new THREE.PlaneGeometry(20, 11, 24, 14);
        this.volWireGeo.rotateX(-Math.PI / 2);
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0x10b981,
            wireframe: true,
            transparent: true,
            opacity: 0.16,
        });
        const wireMesh = new THREE.Mesh(this.volWireGeo, wireMat);
        wireMesh.position.set(0, 3.38, -3.2);
        this.scene.add(wireMesh);
        this.disposables.push(this.volSurfaceGeo, surfaceMat, this.volWireGeo, wireMat);
    }
    buildEquityRibbons() {
        // Primary Sovereign Gold Alpha Curve
        this.primaryCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-8.5, 1.4, 3.2),
            new THREE.Vector3(-4.5, 2.7, 1.4),
            new THREE.Vector3(-0.8, 2.1, -0.4),
            new THREE.Vector3(3.2, 4.1, -1.2),
            new THREE.Vector3(7.8, 5.2, 0.8),
        ]);
        const goldTubeGeo = new THREE.TubeGeometry(this.primaryCurve, 72, 0.055, 10, false);
        const goldTubeMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xb45309,
            emissiveIntensity: 0.45,
            roughness: 0.18,
            metalness: 0.92,
        });
        const goldRibbon = new THREE.Mesh(goldTubeGeo, goldTubeMat);
        this.scene.add(goldRibbon);
        // Secondary Emerald Momentum Moving-Average Curve
        this.secondaryCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-8.2, 1.1, -2.0),
            new THREE.Vector3(-3.8, 2.0, -0.6),
            new THREE.Vector3(0.4, 3.1, 1.5),
            new THREE.Vector3(4.6, 2.8, 0.2),
            new THREE.Vector3(8.4, 4.3, -1.8),
        ]);
        const emTubeGeo = new THREE.TubeGeometry(this.secondaryCurve, 72, 0.045, 10, false);
        const emTubeMat = new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x047857,
            emissiveIntensity: 0.55,
            roughness: 0.2,
            metalness: 0.88,
        });
        const emRibbon = new THREE.Mesh(emTubeGeo, emTubeMat);
        this.scene.add(emRibbon);
        // Traveling execution pulse nodes
        const nodeGeo = new THREE.SphereGeometry(0.11, 14, 14);
        const nodeMat = new THREE.MeshStandardMaterial({
            color: 0xfef3c7,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.5,
            roughness: 0.1,
            metalness: 0.2,
        });
        for (let i = 0; i < 6; i++) {
            const node = new THREE.Mesh(nodeGeo, nodeMat);
            this.scene.add(node);
            this.pulseNodes.push(node);
        }
        this.disposables.push(goldTubeGeo, goldTubeMat, emTubeGeo, emTubeMat, nodeGeo, nodeMat);
    }
    buildAmbientLiquidityNodes() {
        const count = 120;
        const geo = new THREE.OctahedronGeometry(0.055, 0);
        const mat = new THREE.MeshStandardMaterial({
            color: 0x6ee7b7,
            emissive: 0x10b981,
            emissiveIntensity: 0.5,
            roughness: 0.2,
            metalness: 0.8,
        });
        this.particleMesh = new THREE.InstancedMesh(geo, mat, count);
        this.particleMesh.frustumCulled = false;
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 26;
            const y = 1.2 + Math.random() * 8.5;
            const z = (Math.random() - 0.5) * 20;
            const speed = 0.25 + Math.random() * 0.5;
            const phase = Math.random() * Math.PI * 2;
            this.particleSeeds.push({ x, y, z, speed, phase });
            _dummy.position.set(x, y, z);
            _dummy.scale.setScalar(0.7 + Math.random() * 0.9);
            _dummy.updateMatrix();
            this.particleMesh.setMatrixAt(i, _dummy.matrix);
        }
        this.particleMesh.instanceMatrix.needsUpdate = true;
        this.particleMesh.computeBoundingSphere();
        this.scene.add(this.particleMesh);
        this.disposables.push(geo, mat);
    }
    updateCandlesticks(t) {
        const count = this.candleMeta.length;
        for (let i = 0; i < count; i++) {
            const meta = this.candleMeta[i];
            const wave = Math.sin(t * this.curWaveSpeed + meta.phase) * this.curWaveAmp +
                Math.cos(t * this.curWaveSpeed * 0.65 - meta.x * 0.35) * (this.curWaveAmp * 0.45);
            const h = Math.max(0.28, (meta.baseHeight + wave) * this.curCandleScale);
            const yBase = 0.22;
            // Body
            _dummy.position.set(meta.x, yBase, meta.z);
            _dummy.rotation.set(0, 0, 0);
            _dummy.scale.set(1, h, 1);
            _dummy.updateMatrix();
            this.candleBodyMesh.setMatrixAt(i, _dummy.matrix);
            // Wick extending above body
            const wickH = h + meta.wickExtra * (0.65 + 0.35 * Math.sin(t * 0.8 + meta.phase));
            _dummy.position.set(meta.x, yBase, meta.z);
            _dummy.scale.set(1, wickH, 1);
            _dummy.updateMatrix();
            this.candleWickMesh.setMatrixAt(i, _dummy.matrix);
            // Equilibrium crown collar at top of body
            _dummy.position.set(meta.x, yBase + h + 0.03, meta.z);
            _dummy.scale.set(1, 1, 1);
            _dummy.updateMatrix();
            this.candleCapMesh.setMatrixAt(i, _dummy.matrix);
            // Dynamic color classification based on regime bullRatio & wave polarity
            const polarity = meta.randVal + wave * 0.14;
            if (polarity < this.curBullRatio * 0.82) {
                _color.copy(COLOR_BULL);
            }
            else if (polarity < this.curBullRatio + 0.14) {
                _color.copy(COLOR_GOLD);
            }
            else {
                _color.copy(COLOR_BEAR);
            }
            this.candleBodyMesh.setColorAt(i, _color);
        }
        this.candleBodyMesh.instanceMatrix.needsUpdate = true;
        if (this.candleBodyMesh.instanceColor)
            this.candleBodyMesh.instanceColor.needsUpdate = true;
        this.candleWickMesh.instanceMatrix.needsUpdate = true;
        this.candleCapMesh.instanceMatrix.needsUpdate = true;
    }
    updatePlinthGrid(t) {
        for (let i = 0; i < this.plinthCoords.length; i++) {
            const p = this.plinthCoords[i];
            const elev = Math.sin(t * 0.9 + p.phase) * 0.06;
            _dummy.position.set(p.x, 0.1 + elev, p.z);
            _dummy.rotation.set(0, 0, 0);
            _dummy.scale.set(1, 1, 1);
            _dummy.updateMatrix();
            this.plinthMesh.setMatrixAt(i, _dummy.matrix);
            const mix = Math.max(0, Math.min(1, 0.5 + elev * 7));
            _color.copy(COLOR_TILE_BASE).lerp(COLOR_TILE_HIGHLIGHT, mix);
            this.plinthMesh.setColorAt(i, _color);
        }
        this.plinthMesh.instanceMatrix.needsUpdate = true;
        if (this.plinthMesh.instanceColor)
            this.plinthMesh.instanceColor.needsUpdate = true;
    }
    updateVolatilitySurface(t) {
        const pos = this.volSurfaceGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const bx = this.volBasePositions[i * 3];
            const bz = this.volBasePositions[i * 3 + 2];
            const smile = (bx * bx) * 0.012 * this.curVolSkew;
            const wave = Math.sin(bx * 0.42 + t * 0.9) * 0.42 * this.curVolSkew +
                Math.cos(bz * 0.55 - t * 0.7) * 0.34 * this.curVolSkew;
            pos.setY(i, smile + wave);
        }
        pos.needsUpdate = true;
        this.volSurfaceGeo.computeVertexNormals();
        const wirePos = this.volWireGeo.attributes.position;
        for (let i = 0; i < wirePos.count; i++) {
            const bx = wirePos.getX(i);
            const bz = wirePos.getZ(i);
            const smile = (bx * bx) * 0.012 * this.curVolSkew;
            const wave = Math.sin(bx * 0.42 + t * 0.9) * 0.42 * this.curVolSkew +
                Math.cos(bz * 0.55 - t * 0.7) * 0.34 * this.curVolSkew;
            wirePos.setY(i, smile + wave);
        }
        wirePos.needsUpdate = true;
    }
    updatePulseNodes(t) {
        for (let i = 0; i < this.pulseNodes.length; i++) {
            const curve = i % 2 === 0 ? this.primaryCurve : this.secondaryCurve;
            const u = (t * 0.14 + i * 0.17) % 1;
            curve.getPointAt(u, _vec3A);
            this.pulseNodes[i].position.copy(_vec3A);
        }
    }
    updateAmbientParticles(t) {
        for (let i = 0; i < this.particleSeeds.length; i++) {
            const s = this.particleSeeds[i];
            const yOffset = Math.sin(t * s.speed + s.phase) * 0.35;
            _dummy.position.set(s.x, s.y + yOffset, s.z);
            _dummy.rotation.set(t * 0.4 + s.phase, t * 0.3 + s.phase, 0);
            _dummy.scale.setScalar(0.85);
            _dummy.updateMatrix();
            this.particleMesh.setMatrixAt(i, _dummy.matrix);
        }
        this.particleMesh.instanceMatrix.needsUpdate = true;
    }
    sampleScrollCameraPose(scroll) {
        const clamped = THREE.MathUtils.clamp(scroll, 0, 1);
        for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
            const a = CAMERA_KEYFRAMES[i];
            const b = CAMERA_KEYFRAMES[i + 1];
            if (clamped >= a.scroll && clamped <= b.scroll) {
                const localT = (clamped - a.scroll) / Math.max(0.0001, b.scroll - a.scroll);
                const smoothT = localT * localT * (3 - 2 * localT);
                _vec3A.set(...a.pos);
                _vec3B.set(...b.pos);
                _targetCamPos.lerpVectors(_vec3A, _vec3B, smoothT);
                _vec3A.set(...a.lookAt);
                _vec3B.set(...b.lookAt);
                _targetLookAt.lerpVectors(_vec3A, _vec3B, smoothT);
                return;
            }
        }
    }
    updateCamera(delta) {
        if (this.cinemaMode) {
            this.controls.update();
            return;
        }
        this.smoothScroll = THREE.MathUtils.damp(this.smoothScroll, this.targetScroll, 4.5, delta);
        this.smoothPointerX = THREE.MathUtils.damp(this.smoothPointerX, this.pointerX, 3.8, delta);
        this.smoothPointerY = THREE.MathUtils.damp(this.smoothPointerY, this.pointerY, 3.8, delta);
        this.sampleScrollCameraPose(this.smoothScroll);
        // Subtle spatial parallax without fighting scroll choreography
        _targetCamPos.x += this.smoothPointerX * 1.15;
        _targetCamPos.y += this.smoothPointerY * 0.65;
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _targetCamPos.x, 4.5, delta);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _targetCamPos.y, 4.5, delta);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _targetCamPos.z, 4.5, delta);
        _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _targetLookAt.x, 4.5, delta);
        _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _targetLookAt.y, 4.5, delta);
        _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _targetLookAt.z, 4.5, delta);
        this.camera.lookAt(_currentLookAt);
    }
    afterDraw(cb) {
        const gl = this.renderer.getContext();
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
            if (this.disposed) {
                if (sync)
                    gl.deleteSync(sync);
                return;
            }
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
                this.frameId = window.setTimeout(poll, 5);
            }
            else {
                if (sync)
                    gl.deleteSync(sync);
                this.frameId = window.setTimeout(cb, 80);
            }
        };
        this.frameId = window.setTimeout(poll, 5);
    }
    startLoop() {
        this.clock.start();
        if (this.isSoftwareGl) {
            this.renderer.render(this.scene, this.camera);
            this.afterDraw(this.tick);
        }
        else {
            this.frameId = requestAnimationFrame(this.tick);
        }
    }
    setScrollProgress(progress) {
        this.targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
    }
    setRegime(regime) {
        this.regime = regime;
    }
    setTimeScale(scale) {
        this.timeScale = THREE.MathUtils.clamp(scale, 0.1, 3.0);
    }
    setCinemaMode(enabled) {
        this.cinemaMode = enabled;
        this.controls.enabled = enabled;
        if (enabled) {
            this.controls.target.copy(_currentLookAt);
            this.controls.update();
        }
    }
    resetCinemaCamera() {
        this.camera.position.set(...CAMERA_KEYFRAMES[0].pos);
        _currentLookAt.set(...CAMERA_KEYFRAMES[0].lookAt);
        this.controls.target.copy(_currentLookAt);
        this.controls.update();
    }
    dispose() {
        this.disposed = true;
        cancelAnimationFrame(this.frameId);
        clearTimeout(this.frameId);
        window.removeEventListener('resize', this.handleResize);
        window.removeEventListener('pointermove', this.handlePointerMove);
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('webglcontextlost', this.handleContextLost);
        canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
        this.controls.dispose();
        this.envRenderTarget.dispose();
        this.pmremGenerator.dispose();
        for (const item of this.disposables) {
            item.dispose();
        }
        this.renderer.dispose();
        if (canvas.parentElement === this.container) {
            this.container.removeChild(canvas);
        }
    }
}
