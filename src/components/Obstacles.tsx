import { Hexagon, Square, Circle } from 'lucide-react';

export default function Obstacles() {
  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-16">
      <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12">Obstacles to Avoid</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-gradient-to-br from-gray-500/10 to-gray-600/5 p-8 rounded-xl border border-gray-500/20 hover:border-gray-500/40 transition-all text-center">
          <Hexagon className="h-16 w-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-3">Asteroids</h3>
          <p className="text-sm text-muted-foreground mb-4">Rocky obstacles with random shapes that rotate as they fall</p>
          <div className="inline-block px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium">High Damage</div>
        </div>
        <div className="bg-gradient-to-br from-white/10 to-white/5 p-8 rounded-xl border border-white/20 hover:border-white/40 transition-all text-center">
          <Square className="h-16 w-16 text-white mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-3">Debris</h3>
          <p className="text-sm text-muted-foreground mb-4">Fast-moving metallic squares that are harder to dodge</p>
          <div className="inline-block px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-xs font-medium">Fast Speed</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 p-8 rounded-xl border border-purple-500/20 hover:border-purple-500/40 transition-all text-center">
          <Circle className="h-16 w-16 text-purple-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-3">Black Holes</h3>
          <p className="text-sm text-muted-foreground mb-4">Gravitational vortexes that pull your ship towards them</p>
          <div className="inline-block px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-medium">Gravity Pull</div>
        </div>
      </div>
    </section>
  );
}
