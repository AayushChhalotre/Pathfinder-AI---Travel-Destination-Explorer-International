import { useState } from "react";
import { useListTrips, useDeleteTrip, TripStatus } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, Trash2, Heart, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Trips() {
  const { data: trips, isLoading, refetch } = useListTrips();
  const deleteTrip = useDeleteTrip();
  const [activeTab, setActiveTab] = useState<TripStatus>("wishlist");

  const handleDelete = (id: number) => {
    deleteTrip.mutate(id, {
      onSuccess: () => {
        toast.success("Trip removed");
        refetch();
      }
    });
  };

  const filteredTrips = trips?.filter(t => t.status === activeTab) || [];

  return (
    <div className="min-h-screen bg-background p-6 md:p-12 pb-32">
      <div className="max-w-7xl mx-auto space-y-12">
        <header className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-serif">Your Collection</h1>
          <p className="text-muted-foreground text-lg">Curated places waiting for your arrival.</p>
        </header>

        <div className="flex gap-2 overflow-x-auto pb-4 hide-scrollbar">
          {["wishlist", "planning", "booked", "completed"].map((status) => (
            <button
              key={status}
              onClick={() => setActiveTab(status as TripStatus)}
              className={cn(
                "px-6 py-3 rounded-full text-sm font-medium capitalize transition-all whitespace-nowrap",
                activeTab === status 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              {status}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-80 rounded-3xl" />)}
          </div>
        ) : filteredTrips.length === 0 ? (
          <div className="py-24 text-center space-y-6 bg-secondary/30 rounded-3xl border border-border border-dashed">
            <Heart className="w-12 h-12 text-muted-foreground mx-auto opacity-50" />
            <div>
              <h3 className="text-2xl font-serif mb-2">No trips here yet</h3>
              <p className="text-muted-foreground">Keep exploring to find your next adventure.</p>
            </div>
            <Link href="/explore">
              <Button variant="outline" className="rounded-full mt-4">Discover Places</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredTrips.map((trip, i) => (
                <motion.div
                  key={trip.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  className="group relative bg-card rounded-3xl overflow-hidden border border-border hover:border-primary/50 transition-colors"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden relative">
                    <img 
                      src={trip.destination?.imageUrl || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800"} 
                      alt={trip.destination?.name || trip.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                    
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        size="icon" 
                        variant="destructive" 
                        className="rounded-full w-8 h-8"
                        onClick={() => handleDelete(trip.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="p-6 relative -mt-12 bg-card/80 backdrop-blur rounded-t-3xl border-t border-border">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-serif mb-1 line-clamp-1">{trip.destination?.name || "Unknown"}</h3>
                        <p className="text-sm flex items-center text-muted-foreground">
                          <MapPin className="w-3 h-3 mr-1" /> {trip.destination?.country}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center text-xs text-muted-foreground bg-secondary/50 p-2 rounded-lg">
                        <Calendar className="w-3 h-3 mr-2" />
                        Saved {format(new Date(trip.savedAt), 'MMM d, yyyy')}
                      </div>

                      {trip.destinationId && (
                        <Link href={`/destinations/${trip.destinationId}`}>
                          <Button variant="secondary" className="w-full rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            View Details <ExternalLink className="w-4 h-4 ml-2" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
