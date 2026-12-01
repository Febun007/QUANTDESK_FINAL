import { useEffect, useRef, useState } from 'react';
import { QuantMarketScene } from '../three/QuantMarketScene';
import fallbackImage from '../assets/images/quantdesk_market_fallback_1795628922743.jpg';
export function MarketCanvas3D({ regime, timeScale, cinemaMode, resetSignal, }) {
    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const [webglUnavailable, setWebglUnavailable] = useState(false);
    useEffect(() => {
        const container = mountRef.current;
        if (!container)
            return;
        let instance = null;
        try {
            instance = new QuantMarketScene(container, {
                onContextLost: () => setWebglUnavailable(true),
                onContextRestored: () => setWebglUnavailable(false),
            });
            sceneRef.current = instance;
        }
        catch {
            setWebglUnavailable(true);
        }
        const handleScroll = () => {
            if (!sceneRef.current)
                return;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? window.scrollY / docHeight : 0;
            sceneRef.current.setScrollProgress(progress);
        };
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            instance?.dispose();
            sceneRef.current = null;
        };
    }, []);
    useEffect(() => {
        sceneRef.current?.setRegime(regime);
    }, [regime]);
    useEffect(() => {
        sceneRef.current?.setTimeScale(timeScale);
    }, [timeScale]);
    useEffect(() => {
        sceneRef.current?.setCinemaMode(cinemaMode);
    }, [cinemaMode]);
    useEffect(() => {
        if (resetSignal > 0) {
            sceneRef.current?.resetCinemaCamera();
        }
    }, [resetSignal]);
    return (<div className={`fixed inset-0 z-0 overflow-hidden bg-[#07090D] ${cinemaMode ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'}`} aria-hidden={!cinemaMode}>
      {/* Fallback architectural 3D render if WebGL fails or context is lost */}
      {webglUnavailable ? (<div className="relative h-full w-full">
          <img           src={fallbackImage} alt="QuantDesk 3D candlestick monoliths visualization" referrerPolicy="no-referrer" className="h-full w-full object-cover opacity-80"/>
          <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/50 to-transparent"/>
        </div>) : (<div ref={mountRef} className="h-full w-full"/>)}
    </div>);
}
