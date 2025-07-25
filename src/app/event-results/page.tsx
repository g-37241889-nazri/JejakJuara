
'use client';
import { useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Award, User, Clock, Ruler } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppContext } from '@/context/AppContext';

const houseColors: { [key: string]: string } = {
  Murphy: "bg-yellow-500",
  Heyden: "bg-red-500",
  Weber: "bg-blue-500",
  Maccarty: "bg-green-500",
};

const medalColors: { [key: number]: string } = {
  1: "text-yellow-500",
  2: "text-slate-400",
  3: "text-amber-700",
};

export default function EventResultsPage() {
  const { events, athletes, results } = useContext(AppContext);

  const eventsWithResults = events.map(event => {
    const eventResults = results
      .filter(r => r.eventId === event.id && (r.time || r.distance)) // Only show athletes with results
      .sort((a, b) => {
          if(event.type === 'Balapan') {
              return (a.time || 999) - (b.time || 999);
          }
          return (b.distance || 0) - (a.distance || 0);
      })
      .map((result, index) => {
        const athlete = athletes.find(a => a.id === result.athleteId);
        return { ...result, athlete, position: index + 1 }; // Assign position based on sort
      });
    return { ...event, results: eventResults };
  }).filter(event => event.results.length > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Keputusan Mengikut Acara</CardTitle>
        <CardDescription>Lihat keputusan penuh untuk setiap acara yang telah berlangsung.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full space-y-2">
          {eventsWithResults.map((event) => (
            <AccordionItem value={event.id} key={event.id} className="border-b-0">
              <AccordionTrigger className="bg-muted hover:bg-muted/80 px-4 py-3 rounded-md text-base font-semibold">
                {event.name} - {event.category}
              </AccordionTrigger>
              <AccordionContent className="pt-2">
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ked.</TableHead>
                        <TableHead>Nama Peserta</TableHead>
                        <TableHead>Rumah Sukan</TableHead>
                        <TableHead className="text-right">{event.type === 'Balapan' ? 'Masa (s)' : 'Jarak (m)'}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {event.results.map((result) => (
                        result.athlete ? (
                          <TableRow key={result.athleteId}>
                            <TableCell className="font-bold text-lg">
                              <div className="flex items-center gap-2">
                                {result.position <= 3 && <Award className={cn("h-6 w-6", medalColors[result.position])} />}
                                {result.position}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-muted-foreground" />
                                {result.athlete.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className={cn("h-3 w-3 rounded-full", houseColors[result.athlete.house])} />
                                {result.athlete.house}
                              </div>
                            </TableCell>
                            <TableCell className="text-right font-mono">
                                <div className="flex items-center justify-end gap-2">
                                    {event.type === 'Balapan' ? <Clock className="h-4 w-4 text-muted-foreground" /> : <Ruler className="h-4 w-4 text-muted-foreground" />}
                                    {event.type === 'Balapan' ? result.time?.toFixed(2) : result.distance?.toFixed(2)}
                                </div>
                            </TableCell>
                          </TableRow>
                        ) : null
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
