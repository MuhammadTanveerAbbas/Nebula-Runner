import { Shield, Clock, Flame, Crosshair } from "lucide-react";

const features = [
  {
    icon: Shield,
    color: "blue",
    title: "Shield",
    desc: "Absorb one hit and keep playing without losing your streak",
  },
  {
    icon: Clock,
    color: "purple",
    title: "Slow Motion",
    desc: "Reduce game speed by 50% for precise maneuvering",
  },
  {
    icon: Flame,
    color: "orange",
    title: "Combo System",
    desc: "Chain dodges for up to 5x score multiplier",
  },
  {
    icon: Crosshair,
    color: "red",
    title: "Laser Beams",
    desc: "Dodge sweeping laser strikes that activate in HARD mode",
  },
];

export default function Features() {
  return (
    <section id="features" className="w-full max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
        Game Features
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map(({ icon: Icon, color, title, desc }) => (
          <div
            key={title}
            className={`bg-gradient-to-br from-${color}-500/10 to-${color}-600/5 p-6 rounded-xl border border-${color}-500/20 hover:border-${color}-500/40 transition-all`}
          >
            <Icon className={`h-12 w-12 text-${color}-500 mb-4`} />
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
