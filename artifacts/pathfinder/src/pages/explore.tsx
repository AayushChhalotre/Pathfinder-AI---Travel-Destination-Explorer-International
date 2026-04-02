import { useGetTrendingDestinations, useGetExploreSummary, useGetSeasonalPicks } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Flame, Compass, ArrowUpRight, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Explore() {
  const { data: trending, isLoading: trendingLoading } = useGetTrendingDestinations();
  const { data: summary, isLoading: summaryLoading } = useGetExploreSummary();
  const currentMonth = new Date().getMonth() + 1;
  const { data: seasonal, isLoading: seasonalLoading } = useGetSeasonalPicks({ query: { month: currentMonth } });

  const isLoading = trendingLoading || summaryLoading || seasonalLoading;

  if (isLoading) {
    return (
      <div className="p-6 md:p-12 space-y-12 min-h-screen">
        <Skeleton className="h-16 w-1/3" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-[400px] w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      <div className="max-w-7xl mx-auto p-6 md:p-12 space-y-16">
        
        {/* Header & Stats */}
        <div className="space-y-8">
          <h1 className="text-5xl md:text-7xl font-serif">Explore</h1>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            <div className="bg-secondary/50 p-6 rounded-3xl border border-border">
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2">Destinations</p>
              <p className="text-3xl font-serif text-primary">{summary?.totalDestinations || 0}</p>
            </div>
            <div className="bg-secondary/50 p-6 rounded-3xl border border-border">
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2">Active Travelers</p>
              <p className="text-3xl font-serif text-primary">{summary?.totalTrips || 0}</p>
            </div>
            <div className="bg-secondary/50 p-6 rounded-3xl border border-border">
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2">Top Vibe</p>
              <p className="text-2xl font-serif text-primary capitalize">{summary?.topVibeCategory || 'N/A'}</p>
            </div>
            <div className="bg-secondary/50 p-6 rounded-3xl border border-border">
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2">Most Desired</p>
              <p className="text-xl font-serif text-primary truncate">{summary?.mostSavedDestination || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Trending */}
        <section className="space-y-8">
          <div className="flex items-center gap-3">
            <Flame className="w-6 h-6 text-primary" />
            <h2 className="text-3xl font-serif">Trending Now</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trending?.slice(0, 6).map((item, i) => (
              <Link key={item.destination.id} href={`/destinations/${item.destination.id}`}>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative h-72 md:h-96 rounded-3xl overflow-hidden cursor-pointer"
                >
                  <img 
                    src={item.destination.imageUrl || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800"} 
                    alt={item.destination.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  
                  <div className="absolute top-4 right-4 bg-background/90 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-primary" />
                    {item.momentum}
                  </div>

                  <div className="absolute bottom-0 left-0 p-6 md:p-8 w-full">
                    <h3 className="text-2xl md:text-3xl font-serif text-white mb-2">{item.destination.name}</h3>
                    <p className="text-white/80 text-sm">{item.destination.country}</p>
                    <div className="mt-4 flex items-center text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity -translate-x-4 group-hover:translate-x-0 duration-300">
                      Explore Place <ArrowUpRight className="w-4 h-4 ml-1" />
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* Seasonal Picks */}
        <section className="space-y-8 pt-12 border-t border-border">
          <div className="flex items-center gap-3">
            <Compass className="w-6 h-6 text-primary" />
            <h2 className="text-3xl font-serif">Perfect for Right Now</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {seasonal?.slice(0, 4).map((dest, i) => (
              <Link key={dest.id} href={`/destinations/${dest.id}`}>
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex bg-secondary/30 border border-border hover:border-primary/50 rounded-3xl overflow-hidden transition-colors h-48"
                >
                  <div className="w-2/5 md:w-1/3">
                    <img 
                      src={dest.imageUrl || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800"} 
                      alt={dest.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex flex-col justify-center flex-1">
                    <h3 className="text-xl font-serif mb-1">{dest.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{dest.country}</p>
                    <p className="text-sm line-clamp-2 text-foreground/80">{dest.tagline}</p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
