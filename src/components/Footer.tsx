import { Github, Twitter, Linkedin, Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full border-t border-border/50 bg-gradient-to-b from-black/80 to-black backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-12">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-10">
          
          {/* Brand Section - Takes 4 columns */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <svg
                width="40"
                height="40"
                viewBox="0 0 16 16"
                className="text-white flex-shrink-0"
                fill="currentColor"
              >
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
              </svg>
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Nebula Runner
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              A browser-based endless space runner. Dodge asteroids, collect orbs, and survive the void with physics-based gameplay.
            </p>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
              </span>
              <span className="text-xs text-purple-400 font-medium">Play Anywhere, Anytime</span>
            </div>
          </div>

          {/* Links Section - Takes 8 columns */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
            
            {/* Project Links */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Project</h3>
              <div className="flex flex-col gap-3">
                <a 
                  href="https://github.com/MuhammadTanveerAbbas/nebula-runner" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-sm text-muted-foreground hover:text-purple-400 transition-colors flex items-center gap-2 group"
                >
                  <Github className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  GitHub Repo
                </a>
                <a 
                  href="https://nebula-runner.vercel.app" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-sm text-muted-foreground hover:text-purple-400 transition-colors"
                >
                  Live Demo
                </a>
                <a 
                  href="https://github.com/MuhammadTanveerAbbas/nebula-runner/blob/main/LICENSE" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-sm text-muted-foreground hover:text-purple-400 transition-colors"
                >
                  MIT License
                </a>
              </div>
            </div>

            {/* Tech Stack */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Built With</h3>
              <div className="flex flex-col gap-3">
                <span className="text-sm text-muted-foreground">Next.js 15</span>
                <span className="text-sm text-muted-foreground">TypeScript</span>
                <span className="text-sm text-muted-foreground">Tailwind CSS</span>
                <span className="text-sm text-muted-foreground">Canvas API</span>
              </div>
            </div>

            {/* Author Links */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Connect</h3>
              <div className="flex flex-col gap-3">
                <a 
                  href="https://themvpguy.vercel.app" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-sm text-muted-foreground hover:text-purple-400 transition-colors flex items-center gap-2 group"
                >
                  <Globe className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Portfolio
                </a>
                <a 
                  href="https://x.com/themvpguy" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-sm text-muted-foreground hover:text-purple-400 transition-colors flex items-center gap-2 group"
                >
                  <Twitter className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Twitter
                </a>
                <a 
                  href="https://linkedin.com/in/muhammadtanveerabbas" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-sm text-muted-foreground hover:text-purple-400 transition-colors flex items-center gap-2 group"
                >
                  <Linkedin className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  LinkedIn
                </a>
              </div>
            </div>

          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border/30 mb-8" />

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Nebula Runner · MIT License
          </p>
          <p className="text-xs text-muted-foreground text-center sm:text-right">
            Built by{" "}
            <a
              href="https://themvpguy.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:text-purple-400 transition-colors font-semibold"
            >
              Muhammad Tanveer Abbas
            </a>
            {" · "}
            <span className="text-muted-foreground/80">SaaS Developer · MVPs in 14–21 days</span>
          </p>
        </div>

      </div>
    </footer>
  );
}
