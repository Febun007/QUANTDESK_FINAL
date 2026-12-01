import { motion } from 'motion/react';
const PROOF_METRICS = [
    {
        value: '+34.8%',
        label: 'Sharpe Improvement',
        detail: 'Measured across 10-year walk-forward US large-cap equity sleeves versus equal-weight.',
    },
    {
        value: '18ms',
        label: 'Signal Evaluation',
        detail: 'Full factor re-ranking and covariance matrix refresh across a 500-ticker universe.',
    },
    {
        value: '14,200+',
        label: 'Indexed Instruments',
        detail: 'Global equities, ETFs, and listed derivatives chains normalized on unified calendars.',
    },
    {
        value: '99.94%',
        label: 'Tick Integrity Rate',
        detail: 'Corporate-action adjusted OHLCV and dividend-reinvested series free of survivorship bias.',
    },
];
export function QuantitativeProof() {
    return (<section id="methodology" className="relative z-10 py-20 lg:py-28 px-6">
      <div className="mx-auto max-w-[1280px] rounded-2xl border border-white/[0.08] bg-[#0B0E14]/[0.95] backdrop-blur-md p-8 lg:p-12">
        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-emerald-400">
              03. Verified Benchmarks
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Precision engineered to survive out-of-sample markets.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Backtests fail when they ignore slippage, borrow costs, and regime shifts. QuantDesk
              enforces point-in-time universe construction and realistic execution modeling across
              every simulation.
            </p>

            {/* Attributable Testimonial */}
            <blockquote className="mt-8 pt-6 border-t border-white/[0.08]">
              <p className="text-sm leading-relaxed text-slate-200">
                &ldquo;Moving our factor screening and options skew checks onto QuantDesk cut our
                morning research prep from ninety minutes to twelve minutes while reducing tail
                drawdown exposure during earnings clusters.&rdquo;
              </p>
              <footer className="mt-4 text-xs text-slate-300">
                <span className="font-semibold text-white">Arjun Menon</span>{' '}
                <span aria-hidden="true">·</span> Head of Systematic Equities, Meridian Capital
                Partners
              </footer>
            </blockquote>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {PROOF_METRICS.map((metric) => (<div key={metric.label} className="rounded-xl border border-white/[0.08] bg-[#07090D]/90 p-6">
                <div className="font-mono text-3xl font-semibold tabular-nums text-emerald-400">
                  {metric.value}
                </div>
                <div className="mt-2 font-display text-base font-semibold text-white">
                  {metric.label}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{metric.detail}</p>
              </div>))}
          </div>
        </motion.div>
      </div>
    </section>);
}
