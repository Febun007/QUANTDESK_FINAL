import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BACKTEST_DATA, SCREENER_TICKERS, } from '../data/marketData';
const FACTOR_FILTERS = ['All', 'Momentum', 'Quality', 'Value', 'Low Vol'];
const TENOR_METRICS = {
    '7D': {
        atmVol: '13.4%',
        skew25d: '+4.8 pts',
        gammaExposure: '$2.1B Long',
        callPutRatio: '1.38x',
    },
    '30D': {
        atmVol: '15.9%',
        skew25d: '+6.2 pts',
        gammaExposure: '$4.7B Long',
        callPutRatio: '1.24x',
    },
    '90D': {
        atmVol: '18.2%',
        skew25d: '+7.9 pts',
        gammaExposure: '$6.4B Neutral',
        callPutRatio: '1.12x',
    },
};
function buildSvgPolylinePoints(values, minVal, maxVal) {
    const width = 320;
    const height = 110;
    const padY = 10;
    const range = Math.max(1, maxVal - minVal);
    return values
        .map((val, idx) => {
        const x = (idx / Math.max(1, values.length - 1)) * width;
        const y = height - padY - ((val - minVal) / range) * (height - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
        .join(' ');
}
export function CapabilitiesBento() {
    const [factor, setFactor] = useState('All');
    const [tenor, setTenor] = useState('30D');
    const [timeframe, setTimeframe] = useState('1Y');
    const [shockPct, setShockPct] = useState(-10);
    const filteredTickers = useMemo(() => {
        if (factor === 'All')
            return SCREENER_TICKERS.slice(0, 5);
        return SCREENER_TICKERS.filter((t) => t.factor === factor);
    }, [factor]);
    const bt = BACKTEST_DATA[timeframe];
    const { quantLine, benchLine } = useMemo(() => {
        const all = [...bt.quantPoints, ...bt.benchmarkPoints];
        const min = Math.min(...all);
        const max = Math.max(...all);
        return {
            quantLine: buildSvgPolylinePoints(bt.quantPoints, min, max),
            benchLine: buildSvgPolylinePoints(bt.benchmarkPoints, min, max),
        };
    }, [bt]);
    const stressMetrics = useMemo(() => {
        // Unhedged tracks 1.08x beta shock; QuantDesk volatility-targeted sleeve cushions drawdowns
        const unhedged = Number((shockPct * 1.08).toFixed(1));
        const hedged = shockPct < 0
            ? Number((shockPct * 0.42).toFixed(1))
            : Number((shockPct * 0.86).toFixed(1));
        const capitalPreserved = Math.max(0, Number((hedged - unhedged).toFixed(1)));
        const recoveryDays = shockPct < 0 ? Math.round(Math.abs(shockPct) * 2.4) : 0;
        return { unhedged, hedged, capitalPreserved, recoveryDays };
    }, [shockPct]);
    const tenorData = TENOR_METRICS[tenor];
    return (<section id="capabilities" className="relative z-10 py-20 lg:py-28 px-6">
      <div className="mx-auto max-w-[1280px]">
        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="max-w-2xl mb-12 rounded-2xl border border-white/[0.08] bg-[#07090D]/[0.88] backdrop-blur-md p-6 lg:p-7">
          <p className="text-xs font-medium tracking-wide text-emerald-400">
            02. Core Analytical Modules
          </p>
          <h2 className="mt-3 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
            Built for factor screening, skew modeling, and systematic execution.
          </h2>
        </motion.div>

        {/* Asymmetric 3-column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 01 (col-span-2): Multi-Factor Equity Screener */}
          <motion.article initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-2 rounded-2xl border border-white/[0.08] bg-[#0B0E14]/[0.95] backdrop-blur-md p-6 lg:p-8 flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  01. Multi-Factor Equity Screener
                </h3>
                <p className="mt-1.5 text-sm text-slate-300 max-w-lg">
                  Rank equities across Momentum, Quality, Value, and Low-Volatility z-scores with
                  live risk-adjusted Sharpe filters.
                </p>
              </div>

              {/* Interactive Factor Tabs */}
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#07090D] p-1" role="tablist" aria-label="Factor filter">
                {FACTOR_FILTERS.map((f) => (<button key={f} type="button" role="tab" aria-selected={factor === f} onClick={() => setFactor(f)} className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${factor === f
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'}`}>
                    {f}
                  </button>))}
              </div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] text-xs font-medium text-slate-300">
                    <th className="pb-3 pr-4">Symbol</th>
                    <th className="pb-3 pr-4">Factor &amp; Sector</th>
                    <th className="pb-3 pr-4 text-right">Last Price</th>
                    <th className="pb-3 pr-4 text-right">24h Move</th>
                    <th className="pb-3 text-right">Sharpe / Z-Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-sm">
                  {filteredTickers.map((row) => {
            const isUp = row.direction === 'Up';
            return (<tr key={row.symbol} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 pr-4">
                          <div className="font-mono font-semibold text-white">{row.symbol}</div>
                          <div className="text-xs text-slate-300">{row.company}</div>
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-300">
                          {row.factor} <span aria-hidden="true">·</span> {row.sector}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-white">
                          ${row.price.toFixed(2)}
                        </td>
                        <td className={`py-3 pr-4 text-right font-mono tabular-nums text-xs font-medium ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {row.direction} {row.changePct >= 0 ? '+' : ''}
                          {row.changePct.toFixed(2)}%
                        </td>
                        <td className="py-3 text-right font-mono tabular-nums text-xs text-slate-200">
                          {row.sharpe.toFixed(2)} <span aria-hidden="true">/</span> {row.zScore}
                        </td>
                      </tr>);
        })}
                </tbody>
              </table>
            </div>
          </motion.article>

          {/* Card 02 (col-span-1): Volatility & Skew Surface */}
          <motion.article initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-1 rounded-2xl border border-white/[0.08] bg-[#0B0E14]/[0.95] backdrop-blur-md p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-white">
                02. Options Skew Surface
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Inspect implied volatility term structure across expiries to isolate mispriced tail
                hedges.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-[#07090D] p-1" role="tablist" aria-label="Option expiry tenor">
                {['7D', '30D', '90D'].map((key) => (<button key={key} type="button" role="tab" aria-selected={tenor === key} onClick={() => setTenor(key)} className={`rounded-md py-1.5 text-xs font-mono tabular-nums transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${tenor === key
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'}`}>
                    {key}
                  </button>))}
              </div>
            </div>

            <div className="mt-6 space-y-4 pt-5 border-t border-white/[0.08]">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-300">ATM Implied Volatility</span>
                <span className="font-mono text-lg font-semibold tabular-nums text-white">
                  {tenorData.atmVol}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-300">25-Delta Put/Call Skew</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-amber-400">
                  {tenorData.skew25d}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-300">Dealer Gamma Exposure</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-emerald-400">
                  {tenorData.gammaExposure}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-300">Volume Call/Put Ratio</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-200">
                  {tenorData.callPutRatio}
                </span>
              </div>
            </div>
          </motion.article>

          {/* Card 03 (col-span-1): Algorithmic Backtesting Engine */}
          <motion.article initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-1 rounded-2xl border border-white/[0.08] bg-[#0B0E14]/[0.95] backdrop-blur-md p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-white">
                  03. Equity Backtester
                </h3>
              </div>
              <p className="mt-1.5 text-sm text-slate-300">
                Compare walk-forward strategy equity curves against passive index benchmarks.
              </p>

              <div className="mt-5 grid grid-cols-4 gap-1 rounded-lg border border-white/[0.08] bg-[#07090D] p-1" role="tablist" aria-label="Backtest timeframe">
                {['1M', '6M', '1Y', '5Y'].map((tf) => (<button key={tf} type="button" role="tab" aria-selected={timeframe === tf} onClick={() => setTimeframe(tf)} className={`rounded-md py-1.5 text-xs font-mono tabular-nums transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${timeframe === tf
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'}`}>
                    {tf}
                  </button>))}
              </div>
            </div>

            {/* Clean SVG Curve Chart */}
            <div className="mt-6">
              <svg viewBox="0 0 320 110" className="w-full h-28 overflow-visible" role="img" aria-label={`Backtest equity curve over ${timeframe}`}>
                <line x1="0" y1="95" x2="320" y2="95" stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
                <line x1="0" y1="50" x2="320" y2="50" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" strokeWidth="1"/>
                <polyline fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={benchLine}/>
                <polyline fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={quantLine}/>
              </svg>

              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-mono tabular-nums font-semibold">
                  Strategy {bt.quantReturn}
                </span>
                <span className="text-slate-300 font-mono tabular-nums">
                  Index {bt.benchmarkReturn}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-300 font-mono tabular-nums">
                <span>Max DD {bt.maxDrawdown}</span>
                <span>Win Rate {bt.winRate}</span>
              </div>
            </div>
          </motion.article>

          {/* Card 04 (col-span-2): Real-Time Portfolio Stress Simulator */}
          <motion.article initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-2 rounded-2xl border border-white/[0.08] bg-[#0B0E14]/[0.95] backdrop-blur-md p-6 lg:p-8 flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  04. Portfolio Stress &amp; Drawdown Simulator
                </h3>
                <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
                  Simulate an abrupt index shock to compare passive beta exposure against a
                  QuantDesk volatility-targeted allocation.
                </p>
              </div>
              <div className="font-mono text-sm tabular-nums text-white">
                Market Shock:{' '}
                <span className={shockPct < 0 ? 'text-rose-400' : 'text-emerald-400'}>
                  {shockPct >= 0 ? '+' : ''}
                  {shockPct}%
                </span>
              </div>
            </div>

            <div className="mt-6">
              <input type="range" min="-25" max="15" step="1" value={shockPct} onChange={(e) => setShockPct(parseInt(e.target.value, 10))} className="w-full accent-emerald-400 cursor-pointer" aria-label="Simulate market shock percentage"/>
              <div className="mt-2 flex justify-between text-[11px] font-mono tabular-nums text-slate-300">
                <span>-25% Crash</span>
                <span>-10% Correction</span>
                <span>0% Flat</span>
                <span>+15% Rally</span>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/[0.08]">
              <div>
                <div className="text-xs text-slate-300">Unhedged Portfolio Impact</div>
                <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${stressMetrics.unhedged < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {stressMetrics.unhedged >= 0 ? '+' : ''}
                  {stressMetrics.unhedged}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-300">QuantDesk Hedged Sleeve</div>
                <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${stressMetrics.hedged < 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {stressMetrics.hedged >= 0 ? '+' : ''}
                  {stressMetrics.hedged}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-300">
                  {shockPct < 0 ? 'Drawdown Cushion / Recovery' : 'Beta Capture Efficiency'}
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
                  {shockPct < 0
            ? `+${stressMetrics.capitalPreserved}% · ${stressMetrics.recoveryDays}d`
            : '86.0% Upside'}
                </div>
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>);
}
