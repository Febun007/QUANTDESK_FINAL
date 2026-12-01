import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { CinemaModeBar } from './components/CinemaModeBar';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { HeroSection } from './components/HeroSection';
import { MarketCanvas3D } from './components/MarketCanvas3D';
import { MarketRegimeExplorer } from './components/MarketRegimeExplorer';
import { Navbar } from './components/Navbar';
import { QuantitativeProof } from './components/QuantitativeProof';
import { TerminalLaunchSection } from './components/TerminalLaunchSection';
export default function App({ onOpenLogin }) {
    const [regime, setRegime] = useState('bull');
    const [timeScale, setTimeScale] = useState(1.0);
    const [cinemaMode, setCinemaMode] = useState(false);
    const [resetSignal, setResetSignal] = useState(0);
    useEffect(() => {
        if (!cinemaMode)
            return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setCinemaMode(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [cinemaMode]);
    return (<MotionConfig reducedMotion="user">
      <div className="qd-landing relative min-h-screen bg-[#07090D] text-slate-100">
        {/* Persistent Interactive 3D Stock Market Canvas */}
        <MarketCanvas3D regime={regime} timeScale={timeScale} cinemaMode={cinemaMode} resetSignal={resetSignal}/>

        {/* Top Navigation Bar */}
        <Navbar cinemaMode={cinemaMode} onOpenLogin={onOpenLogin} />

        {/* Editorial Scroll Layers (hidden cleanly when inspecting the 3D scene in Cinema Mode) */}
        <main className={`relative z-10 transition-opacity duration-300 ${cinemaMode ? 'pointer-events-none opacity-0 select-none' : 'opacity-100'}`}>
          <HeroSection
            onEnterCinemaMode={() => setCinemaMode(true)}
            onOpenLogin={onOpenLogin}
          />

          <MarketRegimeExplorer regime={regime} onSelectRegime={setRegime} timeScale={timeScale} onChangeTimeScale={setTimeScale} onEnterCinemaMode={() => setCinemaMode(true)}/>

          <CapabilitiesBento />

          <QuantitativeProof />

          <TerminalLaunchSection onOpenLogin={onOpenLogin} />
        </main>

        {/* Bottom Dock for 3D Cinema Orbit Inspection Mode */}
        <CinemaModeBar visible={cinemaMode} regime={regime} onSelectRegime={setRegime} timeScale={timeScale} onChangeTimeScale={setTimeScale} onResetCamera={() => setResetSignal((n) => n + 1)} onExit={() => setCinemaMode(false)}/>
      </div>
    </MotionConfig>);
}
