import type { GameStatus } from "@/lib/game/gameStatus";

type HeroProps = {
  gameStatus: GameStatus;
  score?: number;
};

const PixelRocket = () => (
  <svg
    width="64"
    height="64"
    viewBox="0 0 16 16"
    className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-muted-foreground"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g fill="currentColor">
      <path d="M7 2H9V3H7V2Z" />
      <path d="M6 3H7V4H6V3Z" />
      <path d="M9 3H10V4H9V3Z" />
      <path d="M5 4H6V5H5V4Z" />
      <path d="M10 4H11V5H10V4Z" />
      <path d="M7 4H9V6H7V4Z" />
      <path d="M5 5H7V7H5V5Z" />
      <path d="M9 5H11V7H9V5Z" />
      <path d="M5 7H6V9H5V7Z" />
      <path d="M10 7H11V9H10V7Z" />
      <path d="M6 9H7V10H6V9Z" />
      <path d="M9 9H10V10H9V9Z" />
      <path d="M7 10H9V12H7V10Z" />
      <path d="M4 12H5V13H4V12Z" />
      <path d="M11 12H12V13H11V12Z" />
      <path d="M7 12H9V13H7V12Z" />
      <path d="M3 13H4V14H3V13Z" />
      <path d="M12 13H13V14H12V13Z" />
    </g>
  </svg>
);

export default function Hero({ gameStatus, score = 0 }: HeroProps) {
  const isEnded = gameStatus === "ended";

  return (
    <div className="flex flex-col items-center gap-4 sm:gap-6 animate-fade-in text-center">
      {isEnded && (
        <div className="flex flex-col gap-1 sm:gap-2">
          <p className="text-xl sm:text-2xl md:text-4xl font-bold text-accent tracking-wider animate-pulse">
            Game Over
          </p>
          <p className="text-base sm:text-lg md:text-2xl text-muted-foreground">
            Your final score:{" "}
            <span className="font-bold text-foreground">{score}</span>
          </p>
        </div>
      )}
      {!isEnded && (
        <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          Endless Space Runner No sign-up required
        </div>
      )}
      <div className="flex items-center gap-3 mt-2">
        <PixelRocket />
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-headline text-foreground tracking-wider">
          Nebula Runner
        </h1>
      </div>
      <p className="max-w-2xl text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
        Navigate through asteroid fields with{" "}
        <span className="text-foreground font-semibold">smooth physics</span>,
        collect crystalline orbs, and survive from{" "}
        <span className="text-foreground font-semibold">EASY → INSANE</span>{" "}
        difficulty tiers. Features shields, slow motion, invincibility, laser
        beams, asteroid splits, and{" "}
        <span className="text-foreground font-semibold">
          black hole gravity
        </span>
        .
      </p>
      {!isEnded && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-2 text-sm">
          {[
            { emoji: "🛡️", label: "Shield", color: "blue" },
            { emoji: "⏱️", label: "SlowMo", color: "purple" },
            { emoji: "⚡", label: "Invincible", color: "yellow" },
            { emoji: "🔥", label: "Laser Beams", color: "orange" },
          ].map(({ emoji, label, color }) => (
            <div
              key={label}
              className={`flex flex-col items-center gap-1.5 p-3 bg-gradient-to-br from-${color}-500/10 to-${color}-600/5 rounded-lg border border-${color}-500/20 hover:border-${color}-500/40 transition-all`}
            >
              <span className="text-2xl">{emoji}</span>
              <span className="text-muted-foreground font-medium">{label}</span>
            </div>
          ))}
        </div>
      )}
      {!isEnded && (
        <div className="flex flex-wrap justify-center gap-2 mt-1">
          {["Laser Beams", "Asteroid Splits", "4 Difficulty Tiers"].map(
            (badge, idx) => (
              <span
                key={badge}
                className={`px-3 py-1 text-xs font-medium bg-white/5 border border-white/15 rounded-full text-muted-foreground ${idx === 2 ? "hidden sm:inline" : ""}`}
              >
                {badge}
              </span>
            ),
          )}
        </div>
      )}
    </div>
  );
}
