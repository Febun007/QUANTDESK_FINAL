import { ArrowUpRight } from 'lucide-react';
export function Navbar({ cinemaMode, onOpenLogin }) {
    if (cinemaMode)
        return null;
    return (<header className="fixed top-0 inset-x-0 z-40 h-16 border-b border-white/[0.08] bg-[#07090D]/[0.92] backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Brand wordmark (single text element, one line) */}
        <a href="#top" className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm">
          QuantDesk
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <a href="#terrain" className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm">
            Market Terrain
          </a>
          <a href="#capabilities" className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm">
            Capabilities
          </a>
          <a href="#methodology" className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm">
            Benchmarks
          </a>
          <a href="#terminal" className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm">
            Launch
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button type="button" onClick={onOpenLogin} className="inline-flex items-center gap-1.5 rounded-lg border-0 bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors duration-150 hover:bg-emerald-400 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
            <span>Open Terminal</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true"/>
          </button>
        </div>
      </div>
    </header>);
}
