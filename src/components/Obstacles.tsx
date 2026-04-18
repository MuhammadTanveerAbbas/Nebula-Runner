import { Hexagon, Circle, Minus } from "lucide-react";

export default function Obstacles() {
  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
        Obstacles to Avoid
      </h2>
      <div className="flex flex-col gap-4">

        {/* Asteroids orange */}
        <div className="flex items-center gap-6 p-5 rounded-xl border border-orange-500/20 hover:border-orange-500/50 bg-gradient-to-r from-orange-500/10 via-orange-500/5 to-transparent transition-all group">
          <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-orange-500/15 flex items-center justify-center group-hover:bg-orange-500/25 transition-colors">
            <Hexagon className="h-7 w-7 text-orange-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-lg font-bold">Asteroids</h3>
              <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 rounded-full text-xs font-medium">High Damage</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">Rocky irregular polygons that rotate as they fall. Near-misses can split them into two smaller fragments.</p>
          </div>
          <div className="flex-shrink-0 hidden sm:flex flex-col items-center gap-1">
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Tier</span>
            <span className="text-xs font-bold text-orange-400">ALL TIERS</span>
          </div>
        </div>

        {/* Black Holes violet */}
        <div className="flex items-center gap-6 p-5 rounded-xl border border-violet-500/20 hover:border-violet-500/50 bg-gradient-to-r from-violet-500/10 via-violet-500/5 to-transparent transition-all group">
          <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-violet-500/15 flex items-center justify-center group-hover:bg-violet-500/25 transition-colors">
            <Circle className="h-7 w-7 text-violet-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-lg font-bold">Black Holes</h3>
              <span className="px-2 py-0.5 bg-violet-500/20 text-violet-400 rounded-full text-xs font-medium">Gravity Pull</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">Gravitational vortexes with accretion disks that pull your ship towards them. Shield and Invincibility block the pull.</p>
          </div>
          <div className="flex-shrink-0 hidden sm:flex flex-col items-center gap-1">
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Tier</span>
            <span className="text-xs font-bold text-violet-400">MEDIUM+</span>
          </div>
        </div>

        {/* Laser Beams cyan */}
        <div className="flex items-center gap-6 p-5 rounded-xl border border-cyan-500/20 hover:border-cyan-500/50 bg-gradient-to-r from-cyan-500/10 via-cyan-500/5 to-transparent transition-all group">
          <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-cyan-500/15 flex items-center justify-center group-hover:bg-cyan-500/25 transition-colors">
            <Minus className="h-7 w-7 text-cyan-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-lg font-bold">Laser Beams</h3>
              <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-full text-xs font-medium">HARD+</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">Horizontal laser strikes that appear in HARD mode. A 1.5s warning phase blinks before the beam goes live.</p>
          </div>
          <div className="flex-shrink-0 hidden sm:flex flex-col items-center gap-1">
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Tier</span>
            <span className="text-xs font-bold text-cyan-400">HARD+</span>
          </div>
        </div>

      </div>
    </section>
  );
}
