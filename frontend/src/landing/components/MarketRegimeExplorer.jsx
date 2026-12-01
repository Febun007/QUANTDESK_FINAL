import { motion } from 'motion/react';
import { Compass } from 'lucide-react';
import { MARKET_REGIMES } from '../data/marketData';
const REGIME_LIST = ['bull', 'volatility', 'reversion', 'yield'];
const TEMPO_OPTIONS = [
    { label: '0.5x', value: 0.5 },
    { label: '1.0x', value: 1.0 },
    { label: '1.8x', value: 1.8 },
];
export function MarketRegimeExplorer({ regime, onSelectRegime, timeScale, onChangeTimeScale, onEnterCinemaMode, }) {
    const active = MARKET_REGIMES[regime];
    return (<section id="terrain" className="relative z-10 py-24 lg:py-32 px-6">
      <div className="mx-auto max-w-[1280px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left column: clear editorial narrative + regime controls */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#0B0E14]/[0.94] backdrop-blur-md p-7 lg:p-9">
            <p className="text-xs font-medium tracking-wide text-emerald-400">
              01. Spatial Market Regimes
            </p>
            <h2 className="mt-3 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Watch liquidity and volatility reshape the 3D market terrain.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Select a quantitative regime below to transform the live 3D candlestick matrix and
              implied volatility surface in real time. Each bar encodes dispersion, tick velocity,
              and order-book imbalance.
            </p>

            {/* Interactive Regime Segmented Control */}
            <div className="mt-7">
              <div className="text-xs font-medium text-slate-400 mb-2.5">
                Active Market Regime
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl border border-white/[0.08] bg-[#07090D] p-1.5" role="tablist" aria-label="Market regime presets">
                {REGIME_LIST.map((id) => {
            const selected = regime === id;
            return (<button key={id} type="button" role="tab" aria-selected={selected} onClick={() => onSelectRegime(id)} className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${selected
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'}`}>
                      {MARKET_REGIMES[id].label}
                    </button>);
        })}
              </div>
            </div>

            {/* Regime Summary & Metrics */}
            <div className="mt-6 pt-6 border-t border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-semibold text-white">{active.label}</div>
                <div className="text-xs font-medium text-amber-400">{active.biasLabel}</div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{active.shortDesc}</p>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-white/[0.08]">
                <div>
                  <div className="text-xs text-slate-400">Sharpe Ratio</div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-white">
                    {active.sharpeRatio}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Annualized Vol</div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-white">
                    {active.annualizedVol}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">95% Daily VaR</div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-rose-400">
                    {active.dailyVar95}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Order Flow</div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-400">
                    {active.orderImbalance}
                  </div>
                </div>
              </div>
            </div>

            {/* Simulation Tempo & Direct 3D Orbit CTA */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Wave Tempo:</span>
                <div className="flex items-center gap-1 rounded-lg bg-[#07090D] p-1 border border-white/[0.08]">
                  {TEMPO_OPTIONS.map((opt) => (<button key={opt.value} type="button" onClick={() => onChangeTimeScale(opt.value)} className={`rounded-md px-2.5 py-1 text-xs font-mono tabular-nums transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${Math.abs(timeScale - opt.value) < 0.05
                ? 'bg-white/15 text-white font-semibold'
                : 'text-slate-400 hover:text-white'}`}>
                      {opt.label}
                    </button>))}
                </div>
              </div>

              <button type="button" onClick={onEnterCinemaMode} className="inline-flex items-center gap-2 rounded-lg border border-amber-400/35 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 transition-colors duration-150 hover:bg-amber-500/20 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                <Compass className="h-3.5 w-3.5" aria-hidden="true"/>
                <span>Orbit 3D Sculpture</span>
              </button>
            </div>
          </motion.div>

          {/* Right side left intentionally open as a negative-space window onto the 3D Three.js scene */}
          <div className="hidden lg:flex lg:col-span-6 justify-end items-end min-h-[400px] pointer-events-none">
            <div className="rounded-xl border border-white/10 bg-[#0B0E14]/[0.90] backdrop-blur-md px-4 py-3 text-right">
              <div className="text-xs font-medium text-slate-300">
                Live WebGL Terrain <span aria-hidden="true">·</span> 98 Volumetric Monoliths
              </div>
              <div className="mt-0.5 font-mono text-xs tabular-nums text-emerald-400">
                {active.label} <span aria-hidden="true">/</span> {active.annualizedVol} Implied Vol
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>);
}
