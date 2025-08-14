
export type SportsHouse = 'Murphy' | 'Heyden' | 'Weber' | 'Maccarty';

export const schoolYears: SchoolYear[] = ['Tahun 1', 'Tahun 2', 'Tahun 3', 'Tahun 4', 'Tahun 5', 'Tahun 6'] as const;
export type SchoolYear = (typeof schoolYears)[number];

export type Athlete = {
  id: string;
  name: string;
  year: SchoolYear;
  house: SportsHouse;
};

export const eventCategories = ['Tahun 1', 'Tahun 2', 'Tahun 3', 'Tahun 4', 'Tahun 5', 'Tahun 6'] as const;
export type EventCategory = (typeof eventCategories)[number];

export const eventTypes = ['Balapan', 'Padang'] as const;
export type EventType = (typeof eventTypes)[number];

export type Event = {
  id: string;
  name: string; 
  category: EventCategory;
  time: string;
  type: EventType;
};

export type Result = {
  eventId: string;
  athleteId: string;
  time?: number | null; 
  distance?: number | null;
  position: number | null;
};

export type MedalTally = {
  house: SportsHouse;
  gold: number;
  silver: number;
  bronze: number;
};

export type PastChampionship = {
  id: string;
  year: number;
  eventName: string;
  category: EventCategory;
  recordHolder: string;
  recordTime?: number;
  recordDistance?: number;
}
