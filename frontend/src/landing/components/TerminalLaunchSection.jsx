import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

export function TerminalLaunchSection({ onOpenLogin }) {
  return (
    <section id="terminal" className="relative z-10 pt-16 pb-16 px-6">
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 items-center gap-10 rounded-2xl border border-white/[0.1] bg-[#0B0E14]/95 backdrop-blur-md p-8 lg:grid-cols-12 lg:p-14"
        >
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-amber-400">
              04. Live Workspace Access
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white [text-wrap:balance] lg:text-4xl">
              Launch the QuantDesk terminal directly in your browser.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
              Explore equity analysis, portfolio tools, and market telemetry in your QuantDesk
              workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border-0 bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <span>Open QuantDesk Terminal</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-xs font-mono text-slate-300">
                Sign in or create an account
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#07090D] p-6 lg:col-span-5">
            <h3 className="font-display text-base font-semibold text-white">
              Open your QuantDesk workspace
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Sign in to your account or register to access your personalized market dashboard.
            </p>
            <button
              type="button"
              onClick={onOpenLogin}
              className="mt-5 w-full rounded-lg border border-white/15 bg-white/[0.08] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Sign in or create an account
            </button>
          </div>
        </motion.div>

        <footer className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-white/[0.08] pt-8 text-xs text-slate-300 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-sm font-bold text-white">QuantDesk</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} QuantDesk Research</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#terrain" className="transition-colors hover:text-white">
              Market Terrain
            </a>
            <a href="#capabilities" className="transition-colors hover:text-white">
              Capabilities
            </a>
            <a href="#methodology" className="transition-colors hover:text-white">
              Benchmarks
            </a>
            <button
              type="button"
              onClick={onOpenLogin}
              className="border-0 bg-transparent p-0 text-emerald-400 transition-colors hover:text-emerald-300"
            >
              Open App
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
