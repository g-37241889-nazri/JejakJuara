export type SportsHouse = 'Merah' | 'Biru' | 'Kuning' | 'Hijau';

export type SchoolYear = 'Tahun 1' | 'Tahun 2' | 'Tahun 3' | 'Tahun 4' | 'Tahun 5' | 'Tahun 6';

export type Athlete = {
  id: string;
  name: string;
  year: SchoolYear;
  house: SportsHouse;
};

export type EventCategory = 'Lelaki B18' | 'Perempuan B18' | 'Lelaki B15' | 'Perempuan B15';

export type Event = {
  id: string;
  name: string; 
  category: EventCategory;
  time: string; 
};

export type Result = {
  eventId: string;
  athleteId: string;
  time: number; 
  position: number;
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
  recordTime: number;
}
