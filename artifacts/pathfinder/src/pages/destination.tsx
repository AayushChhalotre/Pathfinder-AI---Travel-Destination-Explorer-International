import { useRoute } from "wouter";
import { useGetDestination, useCreateTrip } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart, MapPin, Thermometer, Banknote, Shield, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { ActivitiesPanel } from "@/components/activities-panel";
import { SocialFeed } from "@/components/social-feed";

export default function Destination() {
  const [, params] = useRoute("/destinations/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: destination, isLoading } = useGetDestination(id, { query: { enabled: !!id } });
  const createTrip = useCreateTrip();
  const { vibeIds } = useStore();

  const handleSave = () => {
    if (!destination) return;
    createTrip.mutate({
      data: {
        destinationId: destination.id,
        name: `Trip to ${destination.name}`,
        status: "wishlist",
        vibeIds: vibeIds.length > 0 ? vibeIds : []
      }
    }, {
      onSuccess: () => toast.success("Added to your wishlist!")
    });
  };

  if (isLoading || !destination) {
    return (
      <div className="min-h-screen">
        <Skeleton className="w-full h-[60vh]" />
        <div className="max-w-4xl mx-auto p-6 md:p-12 space-y-8">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <div className="grid grid-cols-3 gap-6 pt-8">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Section */}
      <div className="relative h-[60vh] md:h-[70vh] w-full">
        <div className="absolute top-6 left-6 z-20 flex gap-4">
          <Link href="/discover">
            <Button variant="outline" size="icon" className="rounded-full bg-background/50 backdrop-blur border-white/20 hover:bg-background/80 text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
        </div>
        
        <img 
          src={destination.imageUrl || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800"} 
          alt={destination.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 max-w-5xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 text-primary">
              <MapPin className="w-5 h-5" />
              <span className="text-lg tracking-widest uppercase">{destination.country}, {destination.region}</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-serif text-foreground">{destination.name}</h1>
            <p className="text-xl md:text-2xl text-foreground/80 max-w-2xl">{destination.tagline}</p>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 md:px-12 py-12 md:py-20 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-8 space-y-16">
          <section>
            <p className="text-lg md:text-xl leading-relaxed text-muted-foreground font-serif">
              {destination.description}
            </p>
          </section>

          <ActivitiesPanel destinationId={destination.id} />

          <section>
            <h3 className="text-sm uppercase tracking-widest text-primary mb-8 font-semibold">Highlights</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {destination.highlights.map((highlight, i) => (
                <div key={i} className="flex items-start gap-4 bg-secondary/50 p-6 rounded-2xl">
                  <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                  <p className="text-foreground/90">{highlight}</p>
                </div>
              ))}
            </div>
          </section>

          <SocialFeed destinationId={destination.id} />
        </div>

        <div className="md:col-span-4 space-y-8">
          <div className="sticky top-8">
            <Button 
              size="lg" 
              className="w-full rounded-2xl h-16 text-lg mb-8"
              onClick={handleSave}
            >
              <Heart className="w-5 h-5 mr-2" />
              Save to Wishlist
            </Button>

            <div className="space-y-4">
              <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-4">Vital Stats</h4>
              
              <div className="flex items-center justify-between p-4 bg-secondary rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Thermometer className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium text-foreground/80">Climate</span>
                </div>
                <span className="capitalize font-serif text-lg">{destination.climate}</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Banknote className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium text-foreground/80">Daily Budget</span>
                </div>
                <span className="capitalize font-serif text-lg">
                  {destination.avgCostPerDay ? `$${destination.avgCostPerDay}` : destination.budget}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium text-foreground/80">Safety Score</span>
                </div>
                <span className="font-serif text-lg">
                  {destination.safetyScore ? `${destination.safetyScore}/100` : "High"}
                </span>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-border">
              <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-4">Perfect Time to Visit</h4>
              <div className="flex flex-wrap gap-2">
                {destination.bestMonths.map((month) => {
                  const date = new Date();
                  date.setMonth(month - 1);
                  const monthName = date.toLocaleString('default', { month: 'short' });
                  return (
                    <span key={month} className="px-4 py-2 bg-background border border-border rounded-full text-sm">
                      {monthName}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
