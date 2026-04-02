import { useRoute } from "wouter";
import { useGetTrip, useGetItinerary, useUpdateItineraryItem, useDeleteItineraryItem, ItineraryItem } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, MapPin, Trash2, GripVertical, Plus } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function TripPlan() {
  const [, params] = useRoute("/trips/:id");
  const id = params?.id ? parseInt(params.id) : 0;

  const { data: trip, isLoading: isLoadingTrip } = useGetTrip(id, { query: { enabled: !!id } });
  const { data: itinerary, isLoading: isLoadingItinerary, refetch } = useGetItinerary(id, { query: { enabled: !!id } });
  
  const deleteItem = useDeleteItineraryItem();

  const handleDelete = (itemId: number) => {
    deleteItem.mutate({ id: itemId }, {
      onSuccess: () => {
        toast.success("Item removed from itinerary");
        refetch();
      }
    });
  };

  if (isLoadingTrip || isLoadingItinerary) {
    return (
      <div className="min-h-screen p-6 md:p-12 max-w-5xl mx-auto space-y-8">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!trip) return <div className="p-12 text-center">Trip not found</div>;

  // Group items by day
  const days = itinerary?.reduce((acc, item) => {
    if (!acc[item.dayNumber]) acc[item.dayNumber] = [];
    acc[item.dayNumber].push(item);
    return acc;
  }, {} as Record<number, ItineraryItem[]>) || {};

  // Sort days
  const sortedDayNumbers = Object.keys(days).map(Number).sort((a, b) => a - b);

  return (
    <div className="min-h-screen bg-background pb-32">
      <div className="relative h-[40vh] w-full">
        <div className="absolute top-6 left-6 z-20 flex gap-4">
          <Link href="/trips">
            <Button variant="outline" size="icon" className="rounded-full bg-background/50 backdrop-blur border-white/20 hover:bg-background/80 text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
        </div>
        
        <img 
          src={trip.destination?.imageUrl || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800"} 
          alt={trip.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <MapPin className="w-4 h-4" />
              <span className="text-sm tracking-widest uppercase">{trip.destination?.name || "Unknown Destination"}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif text-foreground">{trip.name}</h1>
            {trip.notes && <p className="text-foreground/80 max-w-2xl">{trip.notes}</p>}
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 md:p-12">
        <div className="flex justify-between items-end mb-12 border-b border-border pb-6">
          <div>
            <h2 className="text-3xl font-serif">Itinerary</h2>
            <p className="text-muted-foreground mt-2 text-sm">Your day-by-day plan</p>
          </div>
          {trip.destinationId && (
            <Link href={`/destinations/${trip.destinationId}`}>
              <Button variant="outline" className="rounded-full">Find More Activities</Button>
            </Link>
          )}
        </div>

        {sortedDayNumbers.length === 0 ? (
          <div className="text-center py-20 bg-secondary/20 rounded-3xl border border-dashed border-border">
            <h3 className="text-2xl font-serif mb-2">No plans yet</h3>
            <p className="text-muted-foreground mb-6">Start building your itinerary from the destination page.</p>
            {trip.destinationId && (
              <Link href={`/destinations/${trip.destinationId}`}>
                <Button>Explore Activities</Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-16">
            {sortedDayNumbers.map(dayNum => {
              const dayItems = days[dayNum].sort((a, b) => {
                if (a.startTime && b.startTime) return a.startTime.localeCompare(b.startTime);
                return a.orderIndex - b.orderIndex;
              });

              return (
                <section key={dayNum} className="relative">
                  <div className="flex items-center gap-4 mb-8 sticky top-0 bg-background/95 backdrop-blur py-4 z-10">
                    <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-serif text-xl shrink-0">
                      {dayNum}
                    </div>
                    <h3 className="text-2xl font-serif">Day {dayNum}</h3>
                    <div className="h-px bg-border flex-1 ml-4" />
                  </div>

                  <div className="space-y-4 pl-6 md:pl-16 relative">
                    <div className="absolute left-[38px] md:left-[78px] top-0 bottom-0 w-px bg-border/50 -z-10" />
                    
                    <AnimatePresence>
                      {dayItems.map((item, idx) => (
                        <motion.div 
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-card border border-border rounded-2xl p-5 flex gap-4 group hover:border-primary/30 transition-colors"
                        >
                          <div className="flex flex-col items-center gap-2 text-muted-foreground w-16 shrink-0 pt-1">
                            <span className="font-mono text-sm font-medium text-foreground">{item.startTime || "--:--"}</span>
                            {item.endTime && <span className="font-mono text-xs opacity-50">{item.endTime}</span>}
                          </div>
                          
                          <div className="w-3 h-3 rounded-full bg-background border-2 border-primary absolute left-[33px] md:left-[73px] mt-2 shadow-[0_0_0_4px_hsl(var(--background))]" />

                          <div className="flex-1 space-y-2">
                            <div className="flex justify-between items-start">
                              <h4 className="text-xl font-serif text-foreground">{item.title}</h4>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                                onClick={() => handleDelete(item.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            
                            {item.notes && <p className="text-sm text-muted-foreground">{item.notes}</p>}
                            
                            {item.activity && (
                              <div className="mt-4 pt-4 border-t border-border/50 flex gap-4">
                                {item.activity.imageUrl && (
                                  <img src={item.activity.imageUrl} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                                )}
                                <div>
                                  <span className="text-xs font-medium text-primary uppercase tracking-wider">{item.activity.category}</span>
                                  <p className="text-sm mt-0.5 line-clamp-2">{item.activity.description}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
