import { useState } from "react";
import { useListDestinationActivities, Activity, ActivityCategory } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, Tag, Landmark, Utensils, Compass, Bed, Bus, ShoppingBag, GlassWater, ExternalLink, CalendarPlus, ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAddItineraryItem, useListTrips } from "@workspace/api-client-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";

const categoryConfig = {
  attraction: { icon: Landmark, label: "Attractions" },
  restaurant: { icon: Utensils, label: "Dining" },
  experience: { icon: Compass, label: "Experiences" },
  accommodation: { icon: Bed, label: "Stays" },
  transport: { icon: Bus, label: "Transport" },
  shopping: { icon: ShoppingBag, label: "Shopping" },
  nightlife: { icon: GlassWater, label: "Nightlife" },
};

function AddToTripDialog({ activity }: { activity: Activity }) {
  const { data: trips } = useListTrips();
  const addItem = useAddItineraryItem();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<string>("");
  const [day, setDay] = useState("1");
  const [startTime, setStartTime] = useState("09:00");
  const [notes, setNotes] = useState("");

  const handleAdd = () => {
    if (!selectedTrip) return;
    addItem.mutate({
      tripId: parseInt(selectedTrip),
      data: {
        activityId: activity.id,
        dayNumber: parseInt(day),
        orderIndex: 0,
        title: activity.name,
        startTime,
        notes,
      }
    }, {
      onSuccess: () => {
        toast.success(`Added to itinerary Day ${day}`);
        setIsOpen(false);
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" className="w-full mt-4 bg-primary/10 hover:bg-primary/20 text-primary">
          <CalendarPlus className="w-4 h-4 mr-2" /> Add to Trip
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add {activity.name} to Trip</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Select Trip</Label>
            <Select value={selectedTrip} onValueChange={setSelectedTrip}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a trip..." />
              </SelectTrigger>
              <SelectContent>
                {trips?.map(t => (
                  <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Day Number</Label>
              <Input type="number" min={1} value={day} onChange={e => setDay(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Reservation info..." />
          </div>
          <Button onClick={handleAdd} className="w-full" disabled={!selectedTrip || addItem.isPending}>
            {addItem.isPending ? "Adding..." : "Add to Itinerary"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ActivitiesPanel({ destinationId }: { destinationId: number }) {
  const { data: activities, isLoading } = useListDestinationActivities(destinationId, {}, { query: { enabled: !!destinationId } });
  const [activeTab, setActiveTab] = useState<ActivityCategory | "all">("all");

  const filtered = activeTab === "all" ? activities : activities?.filter(a => a.category === activeTab);

  if (isLoading) {
    return (
      <section className="space-y-6 my-16">
        <h3 className="text-sm uppercase tracking-widest text-primary font-semibold">Activities & Places</h3>
        <div className="flex gap-4 overflow-x-auto">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="w-80 h-96 rounded-3xl shrink-0" />)}
        </div>
      </section>
    );
  }

  if (!activities?.length) return null;

  const categories = Array.from(new Set(activities.map(a => a.category)));

  return (
    <section className="space-y-8 my-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-sm uppercase tracking-widest text-primary font-semibold">Activities & Places</h3>
        <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
          <Button
            variant={activeTab === "all" ? "default" : "outline"}
            size="sm"
            className="rounded-full border-white/10"
            onClick={() => setActiveTab("all")}
          >
            All
          </Button>
          {categories.map(cat => {
            const config = categoryConfig[cat as keyof typeof categoryConfig];
            if (!config) return null;
            const Icon = config.icon;
            return (
              <Button
                key={cat}
                variant={activeTab === cat ? "default" : "outline"}
                size="sm"
                className="rounded-full border-white/10 flex items-center gap-2"
                onClick={() => setActiveTab(cat)}
              >
                <Icon className="w-3 h-3" />
                {config.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="flex overflow-x-auto gap-6 pb-8 hide-scrollbar snap-x snap-mandatory">
        {filtered?.map((activity) => {
          const config = categoryConfig[activity.category as keyof typeof categoryConfig];
          const Icon = config?.icon || Compass;

          return (
            <div key={activity.id} className="w-[340px] shrink-0 snap-start bg-card border border-border rounded-3xl overflow-hidden flex flex-col group hover:border-primary/30 transition-colors">
              {activity.imageUrl ? (
                <div className="h-48 w-full overflow-hidden relative">
                  <img src={activity.imageUrl} alt={activity.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute top-4 left-4 bg-background/80 backdrop-blur px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-medium border border-white/10">
                    <Icon className="w-3 h-3 text-primary" />
                    <span className="capitalize">{activity.category}</span>
                  </div>
                </div>
              ) : (
                <div className="h-32 bg-secondary/50 flex items-center justify-center relative">
                  <Icon className="w-8 h-8 text-muted-foreground opacity-50" />
                  <div className="absolute top-4 left-4 bg-background/80 backdrop-blur px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-medium border border-white/10">
                    <Icon className="w-3 h-3 text-primary" />
                    <span className="capitalize">{activity.category}</span>
                  </div>
                </div>
              )}
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-serif text-xl line-clamp-1">{activity.name}</h4>
                  {activity.priceRange && (
                    <Badge variant="secondary" className="capitalize shrink-0 ml-2 bg-secondary/50">
                      {activity.priceRange}
                    </Badge>
                  )}
                </div>
                
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{activity.description}</p>
                
                <div className="space-y-3 mb-4 flex-1">
                  {activity.durationMinutes && (
                    <div className="flex items-center gap-2 text-xs text-foreground/80">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                      {Math.floor(activity.durationMinutes / 60)}h {activity.durationMinutes % 60}m
                    </div>
                  )}
                  {activity.placeName && (
                    <div className="flex items-center gap-2 text-xs text-foreground/80 line-clamp-1">
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate">{activity.placeName}</span>
                    </div>
                  )}
                </div>

                {activity.openingHours && (
                  <div className="bg-secondary/30 rounded-xl p-3 mb-4 text-[10px] space-y-1 font-mono">
                    {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => {
                      const val = activity.openingHours?.[day as keyof typeof activity.openingHours];
                      if (!val) return null;
                      const isToday = new Date().getDay() === ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(day);
                      return (
                        <div key={day} className={cn("flex justify-between items-center", isToday ? "text-primary font-bold" : "text-muted-foreground")}>
                          <span className="uppercase">{day.slice(0,3)}</span>
                          <span>{val}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-auto space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    {activity.bookingRequired && (
                      <Badge variant="outline" className="text-[10px] border-primary/20 text-primary">Booking Req</Badge>
                    )}
                    {activity.bookingUrl && (
                      <a href={activity.bookingUrl} target="_blank" rel="noreferrer" className="text-xs flex items-center text-muted-foreground hover:text-primary ml-auto">
                        Book <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                    )}
                  </div>
                  <AddToTripDialog activity={activity} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
