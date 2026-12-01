import { RotateCcw, X } from 'lucide-react';
import { MARKET_REGIMES } from '../data/marketData';
const REGIME_IDS = ['bull', 'volatility', 'reversion', 'yield'];
export function CinemaModeBar({ visible, regime, onSelectRegime, timeScale, onChangeTimeScale, onResetCamera, onExit, }) {
    if (!visible)
        return null;
    return (<div role="region" aria-label="3D Market Viewport Controls" className="fixed bottom-5 left-1/2 z-50 w-[min(920px,94vw)] -translate-x-1/2 rounded-xl border border-white/15 bg-[#0B0E14]/95 px-5 py-3.5 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Market Regime">
          {REGIME_IDS.map((id) => {
            const active = regime === id;
            return (<button key={id} type="button" onClick={() => onSelectRegime(id)} className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${active
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white'}`}>
                {MARKET_REGIMES[id].label}
              </button>);
        })}
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2.5 text-xs text-slate-300 whitespace-nowrap shrink-0">
            <span>Tempo</span>
            <input type="range" min="0.2" max="2.4" step="0.1" value={timeScale} onChange={(e) => onChangeTimeScale(parseFloat(e.target.value))} className="w-24 accent-emerald-400 cursor-pointer" aria-label="3D simulation tempo"/>
            <span className="font-mono tabular-nums text-white w-8">
              {timeScale.toFixed(1)}x
            </span>
          </label>

          <button type="button" onClick={onResetCamera} className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.1] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true"/>
            <span>Reset View</span>
          </button>

          <button type="button" onClick={onExit} className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
            <X className="h-3.5 w-3.5" aria-hidden="true"/>
            <span>Exit 3D View</span>
          </button>
        </div>
      </div>

      <p className="mt-2 text-[11px] text-slate-400">
        Drag to orbit the 3D candlestick skyline · Scroll wheel to zoom · Right-drag to pan
      </p>
    </div>);
}
