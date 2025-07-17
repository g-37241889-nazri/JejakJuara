'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { events, athletes, results } from "@/lib/data";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Award } from "lucide-react";
import { cn } from "@/lib/utils";

const houseColors: { [key: string]: string } = {
  Merah: "bg-red-500",
  Biru: "bg-blue-500",
  Kuning: "bg-yellow-500",
  Hijau: "bg-green-500",
};

export default function LeaderboardPage() {
  const eventsWithResults = events.filter(event => results.some(r => r.eventId === event.id));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Papan Pendahulu</CardTitle>
        <CardDescription>Kedudukan peserta terbaik mengikut acara.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={eventsWithResults[0]?.id} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {eventsWithResults.map((event) => (
              <TabsTrigger key={event.id} value={event.id}>{event.name} ({event.category.split(' ')[0][0]}{event.category.split(' ')[1][0]}{parseInt(event.category.split(' ')[1].slice(1,3))})</TabsTrigger>
            ))}
          </TabsList>
          {eventsWithResults.map((event) => {
            const eventResults = results
              .filter(r => r.eventId === event.id)
              .sort((a, b) => a.position - b.position);
            
            return (
              <TabsContent key={event.id} value={event.id}>
                <h3 className="text-lg font-semibold my-4">{event.name} - {event.category}</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ked.</TableHead>
                      <TableHead>Nama Peserta</TableHead>
                      <TableHead>Rumah Sukan</TableHead>
                      <TableHead className="text-right">Masa (s)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eventResults.map((result) => {
                      const athlete = athletes.find(a => a.id === result.athleteId);
                      if (!athlete) return null;

                      const medalColors: { [key: number]: string } = {
                        1: "text-yellow-500",
                        2: "text-slate-400",
                        3: "text-amber-700",
                      };

                      return (
                        <TableRow key={result.athleteId}>
                          <TableCell className="font-bold text-lg">
                            <div className="flex items-center gap-2">
                                {result.position <= 3 && <Award className={cn("h-6 w-6", medalColors[result.position])} />}
                                {result.position}
                            </div>
                          </TableCell>
                          <TableCell>{athlete.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                                <span className={cn("h-3 w-3 rounded-full", houseColors[athlete.house])} />
                                {athlete.house}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono">{result.time.toFixed(2)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TabsContent>
            );
          })}
        </Tabs>
      </CardContent>
    </Card>
  );
}
