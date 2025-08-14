
'use client';

import { useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Award, Star, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppContext } from '@/context/AppContext';
import { schoolYears } from '@/lib/types';

type AthleteStats = {
  id: string;
  name: string;
  house: string;
  year: string;
  recordsBroken: number;
  medals: { gold: number; silver: number; bronze: number };
  bestMeritPoints: number;
  totalPoints: number;
};

// Simplified merit point calculation (proxy for IAAF points)
// Lower time = higher points. Base points + bonus for being under a threshold.
function calculateMeritPoints(time: number, eventName: string): number {
  if (!eventName.toLowerCase().includes('lari')) return 0;
  const baseScore = 1000;
  // A simple inverse relationship: the faster the time, the higher the points.
  // The '15' is an arbitrary factor to scale the points.
  const points = Math.max(0, baseScore - (time * 15));
  return Math.round(points);
}

const houseColors: { [key: string]: string } = {
  Murphy: "bg-yellow-500",
  Heyden: "bg-red-500",
  Weber: "bg-blue-500",
  Maccarty: "bg-green-500",
};

export default function SportsmanPage() {
    const { athletes, events, results, pastRecords } = useContext(AppContext);

    function getAthleteStats(): AthleteStats[] {
        const stats: { [key: string]: AthleteStats } = {};

        athletes.forEach(athlete => {
            stats[athlete.id] = {
            id: athlete.id,
            name: athlete.name,
            house: athlete.house,
            year: athlete.year,
            recordsBroken: 0,
            medals: { gold: 0, silver: 0, bronze: 0 },
            bestMeritPoints: 0,
            totalPoints: 0,
            };
        });

        events.forEach(event => {
            const eventResults = results
            .filter(r => r.eventId === event.id && (r.time || r.distance))
            .sort((a, b) => {
                if (event.type === 'Balapan') {
                    return (a.time || 999) - (b.time || 999);
                }
                return (b.distance || 0) - (a.distance || 0);
            });

            eventResults.forEach((result, index) => {
                if (!stats[result.athleteId] || !result.time) return;
                const athleteStat = stats[result.athleteId];
                const position = index + 1;

                // Check for broken records
                const record = pastRecords.find(r => r.eventName === event.name && r.category === event.category);
                if (record && result.time && record.recordTime && result.time < record.recordTime) {
                    athleteStat.recordsBroken += 1;
                }
                if (record && result.distance && record.recordDistance && result.distance > record.recordDistance) {
                    athleteStat.recordsBroken += 1;
                }

                // Tally medals for individual events
                if (!event.name.toLowerCase().includes('berganti-ganti')) {
                    if (position === 1) athleteStat.medals.gold += 1;
                    if (position === 2) athleteStat.medals.silver += 1;
                    if (position === 3) athleteStat.medals.bronze += 1;
                }

                // Calculate merit points
                if (result.time) {
                    const meritPoints = calculateMeritPoints(result.time, event.name);
                    if (meritPoints > athleteStat.bestMeritPoints) {
                        athleteStat.bestMeritPoints = meritPoints;
                    }
                }
            });
        });

        // Calculate total points and sort
        return Object.values(stats)
            .map(stat => {
                // Point system: Record = 10000, Gold = 100, Silver = 50, Bronze = 25
                const points = 
                    stat.recordsBroken * 10000 +
                    stat.medals.gold * 100 +
                    stat.medals.silver * 50 +
                    stat.medals.bronze * 25 +
                    stat.bestMeritPoints;
                stat.totalPoints = points;
                return stat;
            })
            .sort((a, b) => b.totalPoints - a.totalPoints);
    }

  const allStats = getAthleteStats();
  const yearsToDisplay: ('Tahun 4' | 'Tahun 5' | 'Tahun 6')[] = ['Tahun 4', 'Tahun 5', 'Tahun 6'];

  const getFilteredStats = (year: string) => {
    return allStats.filter(stat => stat.year === year);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calon Olahragawan Sekolah</CardTitle>
        <CardDescription>Senarai kedudukan atlet terbaik berdasarkan pencapaian keseluruhan.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={yearsToDisplay[0]} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
             {yearsToDisplay.map(year => (
                <TabsTrigger key={year} value={year}>{year}</TabsTrigger>
             ))}
          </TabsList>
          {yearsToDisplay.map(year => (
            <TabsContent key={year} value={year} className="mt-4">
               <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Ked.</TableHead>
                        <TableHead>Nama Atlet</TableHead>
                        <TableHead>Rumah</TableHead>
                        <TableHead className="text-center">Rekod</TableHead>
                        <TableHead className="text-center">E/P/G</TableHead>
                        <TableHead className="text-right">Mata Merit</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {getFilteredStats(year).map((stat, index) => (
                        <TableRow key={stat.id} className={cn(index === 0 && "bg-primary/10")}>
                            <TableCell className="font-bold text-xl">{index + 1}</TableCell>
                            <TableCell className="font-semibold">{stat.name}</TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <span className={cn("h-3 w-3 rounded-full", houseColors[stat.house])} />
                                    {stat.house}
                                </div>
                            </TableCell>
                            <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-1">
                                    {stat.recordsBroken > 0 && <Star className="h-4 w-4 text-yellow-500" />}
                                    {stat.recordsBroken}
                                </div>
                            </TableCell>
                            <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-2 font-mono">
                                    <span className="flex items-center gap-1 text-yellow-500"><Award className="h-4 w-4" />{stat.medals.gold}</span>
                                    <span className="flex items-center gap-1 text-slate-400"><Award className="h-4 w-4" />{stat.medals.silver}</span>
                                    <span className="flex items-center gap-1 text-amber-700"><Award className="h-4 w-4" />{stat.medals.bronze}</span>
                                </div>
                            </TableCell>
                            <TableCell className="text-right font-mono">
                                <div className="flex items-center justify-end gap-1">
                                    <Trophy className="h-4 w-4 text-primary/70"/>
                                    {stat.bestMeritPoints}
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                     {getFilteredStats(year).length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                Tiada data untuk dipaparkan bagi tahun ini.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
               </Table>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
