
'use client';

import React, { createContext, useState, ReactNode } from 'react';
import type { Athlete, Event, Result } from '@/lib/types';
import { 
    athletes as initialAthletes, 
    events as initialEvents, 
    results as initialResults 
} from '@/lib/data';

type AppContextType = {
  athletes: Athlete[];
  setAthletes: React.Dispatch<React.SetStateAction<Athlete[]>>;
  events: Event[];
  setEvents: React.Dispatch<React.SetStateAction<Event[]>>;
  results: Result[];
  setResults: React.Dispatch<React.SetStateAction<Result[]>>;
  addResult: (result: Result) => void;
  updateResult: (eventId: string, athleteId: string, data: Partial<Omit<Result, 'eventId' | 'athleteId'>>) => void;
};

export const AppContext = createContext<AppContextType>({
  athletes: [],
  setAthletes: () => {},
  events: [],
  setEvents: () => {},
  results: [],
  setResults: () => {},
  addResult: () => {},
  updateResult: () => {},
});

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [athletes, setAthletes] = useState<Athlete[]>(initialAthletes);
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [results, setResults] = useState<Result[]>(initialResults);

  const addResult = (result: Result) => {
    setResults(prev => [...prev, result]);
  };

  const updateResult = (eventId: string, athleteId: string, data: Partial<Omit<Result, 'eventId' | 'athleteId'>>) => {
    setResults(prev => {
        const existingResultIndex = prev.findIndex(r => r.eventId === eventId && r.athleteId === athleteId);
        if (existingResultIndex > -1) {
            // Update existing result
            const updatedResults = [...prev];
            updatedResults[existingResultIndex] = { ...updatedResults[existingResultIndex], ...data };
            return updatedResults;
        } else {
            // Add new result if it doesn't exist
            return [...prev, { eventId, athleteId, position: 0, ...data }];
        }
    });
  };

  return (
    <AppContext.Provider value={{ athletes, setAthletes, events, setEvents, results, setResults, addResult, updateResult }}>
      {children}
    </AppContext.Provider>
  );
};
