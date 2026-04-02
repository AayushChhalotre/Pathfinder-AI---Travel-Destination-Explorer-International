import { useState } from "react";
import { useListVibes, MatchRequestBudget, MatchRequestClimate } from "@workspace/api-client-react";
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { data: vibes, isLoading } = useListVibes();
  const { vibeIds, setVibes, budget, setBudget, climate, setClimate, setMonth, setGroupSize } = useStore();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"vibes" | "preferences">("vibes");

  const toggleVibe = (id: number) => {
    if (vibeIds.includes(id)) {
      setVibes(vibeIds.filter(v => v !== id));
    } else {
      setVibes([...vibeIds, id]);
    }
  };

  const handleContinue = () => {
    if (step === "vibes") setStep("preferences");
    else setLocation("/discover");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Skeleton className="w-[80vw] h-[60vh] rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-background text-foreground flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
      
      <div className="flex-1 flex flex-col justify-center max-w-7xl mx-auto w-full px-6 py-12 relative z-10">
        <AnimatePresence mode="wait">
          {step === "vibes" ? (
            <motion.div 
              key="vibes"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full"
            >
              <div className="mb-12 md:mb-16">
                <h1 className="text-4xl md:text-6xl font-serif mb-4 leading-tight">
                  How do you want<br/>to feel?
                </h1>
                <p className="text-lg text-muted-foreground max-w-md">
                  Forget destinations for a moment. Tell us what your soul is asking for, and we'll find the coordinates.
                </p>
              </div>

              <div className="flex gap-4 overflow-x-auto pb-8 snap-x snap-mandatory hide-scrollbar -mx-6 px-6">
                {vibes?.map((vibe) => {
                  const isSelected = vibeIds.includes(vibe.id);
                  return (
                    <button
                      key={vibe.id}
                      onClick={() => toggleVibe(vibe.id)}
                      className={cn(
                        "relative flex-none w-72 md:w-80 aspect-[3/4] rounded-3xl overflow-hidden snap-center transition-all duration-500 group text-left",
                        isSelected ? "ring-2 ring-primary ring-offset-4 ring-offset-background scale-[1.02]" : "hover:scale-[1.01] opacity-80 hover:opacity-100"
                      )}
                    >
                      <div className="absolute inset-0 bg-black/40 z-10 group-hover:bg-black/20 transition-colors" />
                      {isSelected && <div className="absolute inset-0 bg-primary/20 z-10" />}
                      <img 
                        src={vibe.imageUrl || "https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=800"} 
                        alt={vibe.label}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 p-6 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                        <h3 className="text-2xl font-serif text-white mb-2">{vibe.label}</h3>
                        <p className="text-sm text-white/80 line-clamp-2">{vibe.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="preferences"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-2xl mx-auto"
            >
              <h1 className="text-4xl md:text-5xl font-serif mb-12 text-center">A few details to refine the magic.</h1>
              
              <div className="space-y-12">
                <div className="space-y-4">
                  <label className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Budget Vibe</label>
                  <div className="grid grid-cols-3 gap-4">
                    {["budget", "moderate", "luxury"].map((b) => (
                      <button
                        key={b}
                        onClick={() => setBudget(b as MatchRequestBudget)}
                        className={cn(
                          "py-4 px-4 rounded-xl border text-center capitalize text-sm transition-all",
                          budget === b ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50 text-muted-foreground"
                        )}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Climate Preference</label>
                  <div className="flex flex-wrap gap-3">
                    {["tropical", "temperate", "mediterranean", "desert", "arctic"].map((c) => (
                      <button
                        key={c}
                        onClick={() => setClimate(c as MatchRequestClimate)}
                        className={cn(
                          "py-2 px-6 rounded-full border capitalize text-sm transition-all",
                          climate === c ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/50"
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="fixed bottom-24 md:bottom-8 left-0 right-0 flex justify-center z-50 pointer-events-none">
          <div className="pointer-events-auto">
            <Button 
              size="lg" 
              className="rounded-full px-8 h-14 text-lg shadow-2xl disabled:opacity-50"
              onClick={handleContinue}
              disabled={step === "vibes" && vibeIds.length === 0}
            >
              {step === "vibes" ? `Continue with ${vibeIds.length} vibes` : "Find My Places"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
