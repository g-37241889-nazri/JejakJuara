
'use client';

import { useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { MedalTally, SportsHouse } from "@/lib/types";
import { Award } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppContext } from '@/context/AppContext';
import { sportsHouses } from '@/lib/data';

const houseColors: { [key: string]: string } = {
  Murphy: "bg-yellow-500",
  Heyden: "bg-red-500",
  Weber: "bg-blue-500",
  Maccarty: "bg-green-500",
};

export default function MedalsPage() {
  const { events, athletes, results } = useContext(AppContext);

  const calculateMedalTally = (): MedalTally[] => {
    const tally: { [key in SportsHouse]: MedalTally } = {
      Murphy: { house: 'Murphy', gold: 0, silver: 0, bronze: 0 },
      Heyden: { house: 'Heyden', gold: 0, silver: 0, bronze: 0 },
      Weber: { house: 'Weber', gold: 0, silver: 0, bronze: 0 },
      Maccarty: { house: 'Maccarty', gold: 0, silver: 0, bronze: 0 },
    };

    events.forEach(event => {
      const eventResults = results
        .filter(r => r.eventId === event.id && (r.time || r.distance))
        .sort((a, b) => {
            if(event.type === 'Balapan') {
                return (a.time || 999) - (b.time || 999);
            }
            return (b.distance || 0) - (a.distance || 0);
        })
        .slice(0, 3); // Only top 3 get medals

      eventResults.forEach((result, index) => {
        const athlete = athletes.find(a => a.id === result.athleteId);
        if (athlete) {
          const position = index + 1;
          if (position === 1) tally[athlete.house].gold += 1;
          if (position === 2) tally[athlete.house].silver += 1;
          if (position === 3) tally[athlete.house].bronze += 1;
        }
      });
    });

    return Object.values(tally);
  };

  const medalTally = calculateMedalTally();

  const sortedTally = [...medalTally].sort((a, b) => {
    if (a.gold !== b.gold) return b.gold - a.gold;
    if (a.silver !== b.silver) return b.silver - a.silver;
    if (a.bronze !== b.bronze) return b.bronze - a.bronze;
    return 0;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pungutan Pingat Rumah Sukan</CardTitle>
        <CardDescription>Kedudukan rumah sukan berdasarkan pungutan pingat.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ked.</TableHead>
              <TableHead>Rumah Sukan</TableHead>
              <TableHead className="text-center">
                <div className="flex items-center justify-center gap-1">
                    <Award className="h-4 w-4 text-yellow-500" /> Emas
                </div>
              </TableHead>
              <TableHead className="text-center">
                <div className="flex items-center justify-center gap-1">
                    <Award className="h-4 w-4 text-slate-400" /> Perak
                </div>
              </TableHead>
              <TableHead className="text-center">
                <div className="flex items-center justify-center gap-1">
                    <Award className="h-4 w-4 text-amber-700" /> Gangsa
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTally.map((tally: MedalTally, index: number) => (
              <TableRow key={tally.house} className="font-medium">
                <TableCell className="text-lg">{index + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className={cn("h-4 w-4 rounded-full", houseColors[tally.house])} />
                    {tally.house}
                  </div>
                </TableCell>
                <TableCell className="text-center text-lg">{tally.gold}</TableCell>
                <TableCell className="text-center text-lg">{tally.silver}</TableCell>
                <TableCell className="text-center text-lg">{tally.bronze}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
