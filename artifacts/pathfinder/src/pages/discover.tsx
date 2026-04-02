import { useEffect, useState } from "react";
import { useMatchDestinations, useCreateTrip, DestinationMatch } from "@workspace/api-client-react";
import { useStore } from "@/lib/store";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Heart, MapPin, Wind, Wallet, Navigation } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Discover() {
  const { vibeIds, budget, climate, month, groupSize } = useStore();
  const { mutate: match, isPending, data: matches } = useMatchDestinations();
  const createTrip = useCreateTrip();
  const [activeMatch, setActiveMatch] = useState<DestinationMatch | null>(null);

  useEffect(() => {
    if (vibeIds.length > 0) {
      match({ 
        data: { vibeIds, budget, climate, month, groupSize } 
      }, {
        onSuccess: (data) => {
          if (data.length > 0) setActiveMatch(data[0]);
        }
      });
    }
  }, []);

  const handleSave = (destId: number, name: string) => {
    createTrip.mutate({
      data: {
        destinationId: destId,
        name: `Trip to ${name}`,
        status: "wishlist",
        vibeIds
      }
    }, {
      onSuccess: () => toast.success("Saved to wishlist!")
    });
  };

  if (isPending || !matches) {
    return (
      <div className="p-6 md:p-12 space-y-6">
        <Skeleton className="h-8 w-1/3 mb-12" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="col-span-4 space-y-4">
            {[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
          </div>
          <div className="col-span-8">
            <Skeleton className="h-[600px] w-full rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-3xl font-serif mb-4">No perfect matches found</h2>
        <p className="text-muted-foreground mb-8 max-w-md">Try adjusting your preferences or selecting different vibes to broaden the horizon.</p>
        <Link href="/" className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-medium">
          Change Vibes
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col h-screen overflow-hidden">
      <header className="px-6 md:px-10 py-6 border-b border-border/50 shrink-0 flex justify-between items-center bg-background/80 backdrop-blur-md z-10">
        <div>
          <h1 className="text-2xl font-serif tracking-tight">Your Discovery Board</h1>
          <p className="text-sm text-muted-foreground">Based on your selected vibes</p>
        </div>
        <Link href="/">
          <Button variant="outline" size="sm" className="rounded-full">Edit Filters</Button>
        </Link>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Column: Candidate List */}
        <div className="w-full md:w-1/3 lg:w-1/4 overflow-y-auto border-r border-border/50 p-4 md:p-6 space-y-4">
          {matches.map((m, i) => (
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              key={m.destination.id}
              onClick={() => setActiveMatch(m)}
              className={`w-full text-left p-4 rounded-2xl transition-all border ${
                activeMatch?.destination.id === m.destination.id 
                  ? "bg-secondary border-primary/30 shadow-sm" 
                  : "bg-card border-border hover:border-primary/20"
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-serif text-lg leading-tight">{m.destination.name}</h3>
                <div className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs font-semibold">
                  {m.matchScore}%
                </div>
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
                <MapPin className="w-3 h-3" /> {m.destination.country}
              </p>
              <div className="flex gap-2 flex-wrap">
                {m.destination.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="text-[10px] px-2 py-1 rounded bg-background text-muted-foreground uppercase tracking-wider">{tag}</span>
                ))}
              </div>
            </motion.button>
          ))}
        </div>

        {/* Right Column: Active Detail */}
        <div className="flex-1 overflow-y-auto bg-background p-4 md:p-8">
          {activeMatch && (
            <motion.div 
              key={activeMatch.destination.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto space-y-8 pb-20"
            >
              <div className="relative aspect-video md:aspect-[21/9] rounded-3xl overflow-hidden group">
                <img 
                  src={activeMatch.destination.imageUrl || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800"} 
                  alt={activeMatch.destination.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-8 md:p-12 text-white">
                  <h2 className="text-4xl md:text-6xl font-serif mb-2">{activeMatch.destination.name}</h2>
                  <p className="text-lg md:text-xl text-white/80">{activeMatch.destination.tagline}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-8">
                  <section>
                    <h3 className="text-sm uppercase tracking-widest text-primary mb-4 font-semibold">Why this is for you</h3>
                    <ul className="space-y-4">
                      {activeMatch.matchReasons.map((reason, i) => (
                        <li key={i} className="flex gap-3 text-foreground/90">
                          <div className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                          <span className="leading-relaxed">{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h3 className="text-sm uppercase tracking-widest text-muted-foreground mb-4 font-semibold">The Vibe</h3>
                    <p className="text-foreground/80 leading-relaxed text-lg">
                      {activeMatch.destination.description}
                    </p>
                  </section>
                </div>

                <div className="space-y-6">
                  <div className="p-6 rounded-2xl bg-secondary space-y-4">
                    <div className="flex items-center gap-3">
                      <Wind className="text-primary w-5 h-5" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Climate</p>
                        <p className="font-medium capitalize">{activeMatch.destination.climate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Wallet className="text-primary w-5 h-5" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Budget</p>
                        <p className="font-medium capitalize">{activeMatch.priceEstimate || activeMatch.destination.budget}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Navigation className="text-primary w-5 h-5" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Best Time</p>
                        <p className="font-medium">Months: {activeMatch.destination.bestMonths.join(", ")}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <Button 
                      className="w-full rounded-full h-12 text-md"
                      onClick={() => handleSave(activeMatch.destination.id, activeMatch.destination.name)}
                    >
                      <Heart className="w-4 h-4 mr-2" /> Save to Wishlist
                    </Button>
                    <Link href={`/destinations/${activeMatch.destination.id}`}>
                      <Button variant="outline" className="w-full rounded-full h-12">
                        View Full Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
