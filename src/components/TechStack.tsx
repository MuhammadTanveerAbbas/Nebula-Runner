import { Code2, Palette, Zap, Database } from "lucide-react";

export default function TechStack() {
  return (
    <section id="tech-stack" className="w-full max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3">
        Built With Modern Tech
      </h2>
      <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
        No backend, no environment variables, no configuration required runs
        fully offline.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 p-6 rounded-xl border border-blue-500/20 hover:border-blue-500/40 transition-all">
          <Code2 className="h-10 w-10 text-blue-500 mb-4" />
          <h3 className="text-lg font-bold mb-2">Next.js 15</h3>
          <p className="text-sm text-muted-foreground">
            React framework with App Router for blazing fast performance
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">
              React 18
            </span>
            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">
              TypeScript
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 p-6 rounded-xl border border-purple-500/20 hover:border-purple-500/40 transition-all">
          <Palette className="h-10 w-10 text-purple-500 mb-4" />
          <h3 className="text-lg font-bold mb-2">Canvas API</h3>
          <p className="text-sm text-muted-foreground">
            Hardware-accelerated 2D rendering for smooth 60fps gameplay
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs">
              60 FPS
            </span>
            <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs">
              Animations
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 p-6 rounded-xl border border-green-500/20 hover:border-green-500/40 transition-all">
          <Zap className="h-10 w-10 text-green-500 mb-4" />
          <h3 className="text-lg font-bold mb-2">Web Audio API</h3>
          <p className="text-sm text-muted-foreground">
            Procedural sound generation with real-time audio processing
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">
              SFX
            </span>
            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">
              Dynamic
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 p-6 rounded-xl border border-orange-500/20 hover:border-orange-500/40 transition-all">
          <Database className="h-10 w-10 text-orange-500 mb-4" />
          <h3 className="text-lg font-bold mb-2">LocalStorage</h3>
          <p className="text-sm text-muted-foreground">
            Persistent data storage for scores, stats, and achievements
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-orange-500/20 text-orange-400 rounded text-xs">
              Persistent
            </span>
            <span className="px-2 py-1 bg-orange-500/20 text-orange-400 rounded text-xs">
              Fast
            </span>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-3 px-6 py-3 bg-muted/20 rounded-lg border border-border">
          <span className="text-sm text-muted-foreground">Also using:</span>
          <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-xs font-medium">
            Tailwind CSS
          </span>
          <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-xs font-medium">
            Shadcn UI
          </span>
          <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-xs font-medium">
            Lucide Icons
          </span>
          <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-xs font-medium">
            Custom Hooks
          </span>
        </div>
      </div>
    </section>
  );
}
