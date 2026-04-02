import React, { createContext, useContext, useState, ReactNode } from 'react';
import { MatchRequestBudget, MatchRequestClimate, MatchRequestGroupSize } from '@workspace/api-client-react';

interface PathfinderState {
  vibeIds: number[];
  budget?: MatchRequestBudget;
  climate?: MatchRequestClimate;
  month?: number;
  groupSize?: MatchRequestGroupSize;
  setVibes: (ids: number[]) => void;
  setBudget: (budget?: MatchRequestBudget) => void;
  setClimate: (climate?: MatchRequestClimate) => void;
  setMonth: (month?: number) => void;
  setGroupSize: (groupSize?: MatchRequestGroupSize) => void;
}

const StoreContext = createContext<PathfinderState | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [vibeIds, setVibeIds] = useState<number[]>([]);
  const [budget, setBudgetState] = useState<MatchRequestBudget>();
  const [climate, setClimateState] = useState<MatchRequestClimate>();
  const [month, setMonthState] = useState<number>();
  const [groupSize, setGroupSizeState] = useState<MatchRequestGroupSize>();

  const value = {
    vibeIds,
    budget,
    climate,
    month,
    groupSize,
    setVibes: setVibeIds,
    setBudget: setBudgetState,
    setClimate: setClimateState,
    setMonth: setMonthState,
    setGroupSize: setGroupSizeState,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
