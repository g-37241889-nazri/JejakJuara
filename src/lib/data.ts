import type { Athlete, Event, Result, SportsHouse, MedalTally, PastChampionship, SchoolYear } from './types';

export const sportsHouses: SportsHouse[] = ['Murphy', 'Heyden', 'Weber', 'Maccarty'];
export const schoolYears: SchoolYear[] = ["Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6"];


export const athletes: Athlete[] = [
  { id: 'ath01', name: 'Ahmad Faizal', year: 'Tahun 5', house: 'Murphy' },
  { id: 'ath02', name: 'Siti Nurhaliza', year: 'Tahun 6', house: 'Heyden' },
  { id: 'ath03', name: 'Lim Wei Jie', year: 'Tahun 5', house: 'Weber' },
  { id: 'ath04', name: 'Priya Sharma', year: 'Tahun 4', house: 'Maccarty' },
  { id: 'ath05', name: 'Badrul Hisham', year: 'Tahun 5', house: 'Murphy' },
  { id: 'ath06', name: 'Chen Li', year: 'Tahun 4', house: 'Weber' },
  { id: 'ath07', name: 'Amelia Tan', year: 'Tahun 6', house: 'Heyden' },
  { id: 'ath08', name: 'Ravi Kumar', year: 'Tahun 5', house: 'Maccarty' },
];

export const events: Event[] = [
  { id: 'ev01', name: '50m Lari Pecut', category: 'Lelaki B12', time: '08:30', type: 'Balapan' },
  { id: 'ev02', name: '50m Lari Pecut', category: 'Perempuan B12', time: '08:45', type: 'Balapan' },
  { id: 'ev03', name: '80m Lari Pecut', category: 'Lelaki B12', time: '09:00', type: 'Balapan' },
  { id: 'ev04', name: '80m Lari Pecut', category: 'Perempuan B12', time: '09:15', type: 'Balapan' },
  { id: 'ev05', name: '100m Lari Pecut', category: 'Lelaki B12', time: '09:30', type: 'Balapan' },
  { id: 'ev06', name: '100m Lari Pecut', category: 'Perempuan B12', time: '09:45', type: 'Balapan' },
  { id: 'ev07', name: '200m Lari Pecut', category: 'Lelaki B12', time: '10:00', type: 'Balapan' },
  { id: 'ev08', name: '200m Lari Pecut', category: 'Perempuan B12', time: '10:15', type: 'Balapan' },
  { id: 'ev09', name: '4x100m Lari Berganti-ganti', category: 'Lelaki B12', time: '10:30', type: 'Balapan' },
  { id: 'ev10', name: '4x100m Lari Berganti-ganti', category: 'Perempuan B12', time: '10:45', type: 'Balapan' },
  { id: 'ev11', name: '4x200m Lari Berganti-ganti', category: 'Lelaki B12', time: '11:00', type: 'Balapan' },
  { id: 'ev12', name: '4x200m Lari Berganti-ganti', category: 'Perempuan B12', time: '11:15', type: 'Balapan' },
  { id: 'ev13', name: 'Lontar Peluru', category: 'Lelaki B12', time: '09:00', type: 'Padang' },
  { id: 'ev14', name: 'Lontar Peluru', category: 'Perempuan B12', time: '09:00', type: 'Padang' },
  { id: 'ev15', name: 'Lompat Jauh', category: 'Lelaki B12', time: '10:00', type: 'Padang' },
  { id: 'ev16', name: 'Lompat Jauh', category: 'Perempuan B12', time: '10:00', type: 'Padang' },
  { id: 'ev17', name: 'Lompat Tinggi', category: 'Lelaki B12', time: '11:00', type: 'Padang' },
  { id: 'ev18', name: 'Lompat Tinggi', category: 'Perempuan B12', time: '11:00', type: 'Padang' },
];

export const results: Result[] = [
  { eventId: 'ev05', athleteId: 'ath01', time: 11.1, position: 1 }, // New record
  { eventId: 'ev05', athleteId: 'ath03', time: 11.8, position: 2 },
  { eventId: 'ev05', athleteId: 'ath05', time: 12.1, position: 3 },
  { eventId: 'ev05', athleteId: 'ath08', time: 12.2, position: 4 },
  { eventId: 'ev06', athleteId: 'ath02', time: 12.8, position: 1 },
  { eventId: 'ev06', athleteId: 'ath07', time: 13.0, position: 2 },
  { eventId: 'ev07', athleteId: 'ath01', time: 23.2, position: 1 },
  { eventId: 'ev07', athleteId: 'ath03', time: 23.9, position: 2 },
  // Add more results for testing ties
  { eventId: 'ev02', athleteId: 'ath04', time: 8.5, position: 1 },
  { eventId: 'ev03', athleteId: 'ath06', time: 10.5, position: 1 },
  // Field event results
  { eventId: 'ev15', athleteId: 'ath01', distance: 4.5, position: 1 },
  { eventId: 'ev15', athleteId: 'ath05', distance: 4.3, position: 2 },
  { eventId: 'ev13', athleteId: 'ath03', distance: 8.2, position: 1 },
];

export const medalTally: MedalTally[] = [
  { house: 'Murphy', gold: 2, silver: 0, bronze: 1 },
  { house: 'Heyden', gold: 1, silver: 1, bronze: 0 },
  { house: 'Weber', gold: 1, silver: 2, bronze: 0 },
  { house: 'Maccarty', gold: 1, silver: 0, bronze: 0 },
];

export const pastRecords: PastChampionship[] = [
    { id: 'rec01', year: 2023, eventName: '100m Lari Pecut', category: 'Lelaki B12', recordHolder: 'Azamuddin Akil', recordTime: 11.2 },
    { id: 'rec02', year: 2022, eventName: '100m Lari Pecut', category: 'Perempuan B12', recordHolder: 'Fatin Nabila', recordTime: 12.5 },
    { id: 'rec03', year: 2023, eventName: '200m Lari Pecut', category: 'Lelaki B12', recordHolder: 'Khairul Hafiz', recordTime: 22.8 },
    { id: 'rec04', year: 2023, eventName: 'Lompat Jauh', category: 'Lelaki B12', recordHolder: 'Boon Siew', recordDistance: 4.8 },
]
