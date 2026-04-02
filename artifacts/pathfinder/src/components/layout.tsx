import { Link, useLocation } from "wouter";
import { Compass, Map, Heart, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Compass, label: "Vibes" },
    { href: "/discover", icon: Search, label: "Discover" },
    { href: "/explore", icon: Map, label: "Explore" },
    { href: "/trips", icon: Heart, label: "Trips" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <nav className="fixed bottom-0 w-full md:w-20 md:h-screen md:sticky md:top-0 border-t md:border-t-0 md:border-r border-border bg-background/95 backdrop-blur z-50 flex md:flex-col items-center justify-between md:justify-start md:py-8 px-4 md:px-0">
        <div className="hidden md:flex mb-12">
          <Link href="/" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
            <Compass className="w-5 h-5" />
          </Link>
        </div>
        
        <div className="flex md:flex-col gap-2 md:gap-6 w-full md:w-auto justify-around md:justify-start py-3 md:py-0">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "p-3 rounded-xl transition-all duration-300 group flex flex-col items-center gap-1",
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[10px] font-medium md:hidden">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <main className="flex-1 w-full pb-20 md:pb-0 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
