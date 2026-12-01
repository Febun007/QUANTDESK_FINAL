import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Compass, ArrowDown } from 'lucide-react';
import { INITIAL_BENCHMARKS } from '../data/marketData';
export function HeroSection({ onEnterCinemaMode, onOpenLogin }) {
    const [quotes, setQuotes] = useState(INITIAL_BENCHMARKS);
    // Subtle deterministic micro-tick simulation for live tabular numerals
    useEffect(() => {
        const interval = window.setInterval(() => {
            setQuotes((prev) => prev.map((q, idx) => {
                const drift = (Math.sin(Date.now() * 0.0012 + idx * 1.7) * 0.04) / 100;
                const nextPrice = Number((q.price * (1 + drift)).toFixed(2));
                const deltaStep = Number((q.changePct + drift * 18).toFixed(2));
                return {
                    ...q,
                    price: nextPrice,
                    changePct: deltaStep,
                    direction: deltaStep >= 0 ? 'Up' : 'Down',
                };
            }));
        }, 2200);
        return () => window.clearInterval(interval);
    }, []);
    return (<section id="top" className="relative min-h-screen flex flex-col justify-between pt-24 pb-0">
      {/* Contrast scrim on left flank so editorial copy reads effortlessly over the 3D skyline */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[65%] bg-gradient-to-r from-[#07090D]/[0.95] via-[#07090D]/80 to-transparent" aria-hidden="true"/>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] flex-1 flex items-center px-6 py-12 lg:py-20">
        <div className="max-w-2xl">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="text-xs font-medium tracking-wide text-slate-300 mb-5">
            Equities <span aria-hidden="true">·</span> Volatility Surfaces{' '}
            <span aria-hidden="true">·</span> Factor Screening{' '}
            <span aria-hidden="true">·</span> Algorithmic Backtesting
          </motion.p>

          <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }} className="font-display text-[clamp(2.5rem,4.6vw,4.35rem)] font-semibold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
            See every market regime in spatial depth before you execute.
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }} className="mt-6 max-w-xl text-base leading-relaxed text-slate-300">
            QuantDesk unifies multi-factor equity screening, 3D implied volatility surfaces, and
            sub-second portfolio stress testing in one workspace built for disciplined market
            decision-making.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }} className="mt-9 flex flex-wrap items-center gap-4">
            <button type="button" onClick={onOpenLogin} className="inline-flex items-center gap-2 rounded-lg border-0 bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-emerald-400 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
              <span>Launch QuantDesk Live</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true"/>
            </button>

            <button type="button" onClick={onEnterCinemaMode} className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0B0E14]/90 px-5 py-3 text-sm font-medium text-slate-100 transition-colors duration-150 hover:border-amber-400/50 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
              <Compass className="h-4 w-4 text-amber-400" aria-hidden="true"/>
              <span>Inspect 3D Market</span>
            </button>

            <a href="#terrain" className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm">
              <span>Explore Regimes</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true"/>
            </a>
          </motion.div>
        </div>
      </div>

      {/* Full-width 4-column Benchmark Strip anchored at bottom of Hero */}
      <div className="relative z-10 border-t border-white/[0.08] bg-[#0B0E14]/[0.94] backdrop-blur-md">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
          {quotes.map((item) => {
            const isUp = item.direction === 'Up';
            return (<div key={item.id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-white">{item.symbol}</div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {item.name} <span aria-hidden="true">·</span> {item.volumeLabel}
                  </div>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-sm font-semibold text-white">
                    {item.price.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}
                  </div>
                  <div className={`text-xs font-medium ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {item.direction} {item.changePct >= 0 ? '+' : ''}
                    {item.changePct.toFixed(2)}%
                  </div>
                </div>
              </div>);
        })}
        </div>
      </div>
    </section>);
}
