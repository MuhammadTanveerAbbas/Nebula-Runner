import { Mouse, Gamepad2, Star, Trophy } from "lucide-react";

export default function HowToPlay() {
  return (
    <section id="how-to-play" className="w-full max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
        How to Play
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-xl">
            1
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Mouse className="h-5 w-5 text-accent" />
              <h3 className="text-lg font-bold">Control Your Ship</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Move your mouse or drag your finger to navigate through space
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-xl">
            2
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Gamepad2 className="h-5 w-5 text-accent" />
              <h3 className="text-lg font-bold">Dodge Obstacles</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Avoid asteroids, debris, and black holes to survive longer
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-xl">
            3
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Star className="h-5 w-5 text-accent" />
              <h3 className="text-lg font-bold">Collect Power Ups</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Grab boosters for +25 points and power ups for special abilities
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-xl">
            4
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="h-5 w-5 text-accent" />
              <h3 className="text-lg font-bold">Build Combos</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Chain dodges to increase your score multiply to 5x
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
