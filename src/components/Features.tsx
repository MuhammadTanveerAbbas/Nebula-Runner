import { Zap, Shield, Clock, Flame } from 'lucide-react';

export default function Features() {
  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-16">
      <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12">Game Features</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 p-6 rounded-xl border border-yellow-500/20 hover:border-yellow-500/40 transition-all">
          <Zap className="h-12 w-12 text-yellow-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">Invincibility</h3>
          <p className="text-sm text-muted-foreground">Become unstoppable for 5 seconds and pass through any obstacle</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 p-6 rounded-xl border border-blue-500/20 hover:border-blue-500/40 transition-all">
          <Shield className="h-12 w-12 text-blue-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">Shield</h3>
          <p className="text-sm text-muted-foreground">Absorb one hit and keep playing without losing your streak</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 p-6 rounded-xl border border-purple-500/20 hover:border-purple-500/40 transition-all">
          <Clock className="h-12 w-12 text-purple-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">Slow Motion</h3>
          <p className="text-sm text-muted-foreground">Reduce game speed by 50% for precise maneuvering</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 p-6 rounded-xl border border-orange-500/20 hover:border-orange-500/40 transition-all">
          <Flame className="h-12 w-12 text-orange-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">Combo System</h3>
          <p className="text-sm text-muted-foreground">Chain dodges for up to 5x score multiplier</p>
        </div>
      </div>
    </section>
  );
}
