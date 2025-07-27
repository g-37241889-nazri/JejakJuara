
'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue, set, update, push, child } from 'firebase/database';
import type { Athlete, Event, Result } from '@/lib/types';
import { 
    athletes as initialAthletes, 
    events as initialEvents, 
    results as initialResults 
} from '@/lib/data';

type AppContextType = {
  athletes: Athlete[];
  setAthletes: (athletes: Athlete[]) => void; // Simplified for direct writing
  events: Event[];
  setEvents: (events: Event[]) => void; // Simplified for direct writing
  results: Result[];
  setResults: (results: Result[]) => void; // Simplified for direct writing
  addResult: (result: Omit<Result, 'id'>) => void;
  updateResult: (eventId: string, athleteId: string, data: Partial<Omit<Result, 'eventId' | 'athleteId'>>) => void;
  addAthlete: (athlete: Omit<Athlete, 'id'>) => Promise<void>;
  updateAthlete: (athleteId: string, data: Partial<Athlete>) => Promise<void>;
  deleteAthlete: (athleteId: string) => Promise<void>;
  addEvent: (event: Omit<Event, 'id'>) => Promise<void>;
  updateEvent: (eventId: string, data: Partial<Event>) => Promise<void>;
  deleteEvent: (eventId: string) => Promise<void>;
  loading: boolean;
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
  addAthlete: async () => {},
  updateAthlete: async () => {},
  deleteAthlete: async () => {},
  addEvent: async () => {},
  updateEvent: async () => {},
  deleteEvent: async () => {},
  loading: true,
});

// Helper to seed data if the database is empty
const seedDatabase = async () => {
    console.log("Seeding database with initial data...");
    const initialData = {
        athletes: initialAthletes.reduce((acc, obj) => ({...acc, [obj.id]: obj }), {}),
        events: initialEvents.reduce((acc, obj) => ({...acc, [obj.id]: obj }), {}),
        results: initialResults.reduce((acc, obj) => ({...acc, [`${obj.eventId}_${obj.athleteId}`]: obj }), {}),
    };
    await set(ref(db), initialData);
};


export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [athletes, setAthletesState] = useState<Athlete[]>([]);
  const [events, setEventsState] = useState<Event[]>([]);
  const [results, setResultsState] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const dbRef = ref(db);
    const unsubscribe = onValue(dbRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const athletesArray = data.athletes ? Object.values(data.athletes) : [];
        const eventsArray = data.events ? Object.values(data.events) : [];
        const resultsArray = data.results ? Object.values(data.results) : [];
        
        setAthletesState(athletesArray as Athlete[]);
        setEventsState(eventsArray as Event[]);
        setResultsState(resultsArray as Result[]);
      } else {
        // If database is empty, seed it with initial data.
        seedDatabase();
      }
      setLoading(false);
    });

    // Unsubscribe from listener on cleanup
    return () => unsubscribe();
  }, []);

  const addResult = (result: Omit<Result, 'id'>) => {
    const resultId = `${result.eventId}_${result.athleteId}`;
    const resultRef = ref(db, `results/${resultId}`);
    set(resultRef, result);
  };

  const updateResult = (eventId: string, athleteId: string, data: Partial<Omit<Result, 'eventId' | 'athleteId'>>) => {
     const resultId = `${eventId}_${athleteId}`;
     const resultRef = ref(db, `results/${resultId}`);
     update(resultRef, data);
  };
  
  const addAthlete = async (athlete: Omit<Athlete, 'id'>) => {
    const newId = push(child(ref(db), 'athletes')).key;
    if (newId) {
        await set(ref(db, `athletes/${newId}`), { ...athlete, id: newId });
    }
  };

  const updateAthlete = async (athleteId: string, data: Partial<Athlete>) => {
    await update(ref(db, `athletes/${athleteId}`), data);
  };

  const deleteAthlete = async (athleteId: string) => {
    await set(ref(db, `athletes/${athleteId}`), null);
    // Also remove results associated with the athlete
    const allResults = results.filter(r => r.athleteId === athleteId);
    const updates: {[key: string]: null} = {};
    allResults.forEach(r => {
        updates[`/results/${r.eventId}_${r.athleteId}`] = null;
    });
    await update(ref(db), updates);
  };

  const addEvent = async (event: Omit<Event, 'id'>) => {
    const newId = push(child(ref(db), 'events')).key;
     if (newId) {
        await set(ref(db, `events/${newId}`), { ...event, id: newId });
    }
  };

  const updateEvent = async (eventId: string, data: Partial<Event>) => {
    await update(ref(db, `events/${eventId}`), data);
  };

  const deleteEvent = async (eventId: string) => {
    await set(ref(db, `events/${eventId}`), null);
    // Also remove results associated with the event
    const allResults = results.filter(r => r.eventId === eventId);
    const updates: {[key: string]: null} = {};
    allResults.forEach(r => {
        updates[`/results/${r.eventId}_${r.athleteId}`] = null;
    });
    await update(ref(db), updates);
  };

  const setAthletes = (athletes: Athlete[]) => {
     const updates = athletes.reduce((acc, athlete) => ({...acc, [`/athletes/${athlete.id}`]: athlete }), {});
     update(ref(db), updates);
  };
   const setEvents = (events: Event[]) => {
     const updates = events.reduce((acc, event) => ({...acc, [`/events/${event.id}`]: event }), {});
     update(ref(db), updates);
  };
   const setResults = (results: Result[]) => {
     const updates = results.reduce((acc, result) => ({...acc, [`/results/${result.eventId}_${result.athleteId}`]: result }), {});
     update(ref(db), updates);
  };


  return (
    <AppContext.Provider value={{ 
        athletes, 
        setAthletes, 
        events, 
        setEvents, 
        results, 
        setResults, 
        addResult, 
        updateResult,
        addAthlete,
        updateAthlete,
        deleteAthlete,
        addEvent,
        updateEvent,
        deleteEvent,
        loading
    }}>
      {children}
    </AppContext.Provider>
  );
};
