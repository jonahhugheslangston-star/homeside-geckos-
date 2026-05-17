import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Leaf } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/admin", label: "Admin" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col relative overflow-hidden bg-background">
      {/* Decorative blurry glow behind everything */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute top-[20%] right-0 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[120px] pointer-events-none translate-x-1/3" />
      
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors">
            <Leaf className="w-6 h-6" />
            <span className="font-serif font-semibold text-xl tracking-tight">Homeside Geckos</span>
          </Link>
          
          <nav className="flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive 
                      ? "text-primary" 
                      : "text-foreground/70 hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 relative z-10 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-border/50 bg-card py-12 mt-auto relative z-10">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center items-center gap-2 mb-4 text-primary">
            <Leaf className="w-5 h-5" />
            <span className="font-serif font-semibold text-lg">Homeside Geckos</span>
          </div>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            A warm, lively little shop for gecko enthusiasts. Every little life has a story.
          </p>
        </div>
      </footer>
    </div>
  );
}
