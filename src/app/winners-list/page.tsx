
'use client';

import { useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Award, Printer } from "lucide-react";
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

export default function WinnersListPage() {
  const { events, athletes, results } = useContext(AppContext);

  const eventsWithWinners = events
    .map(event => {
      const winners = results
        .filter(r => r.eventId === event.id && (r.time || r.distance))
        .sort((a, b) => {
            if(event.type === 'Balapan') {
                return (a.time || 999) - (b.time || 999);
            }
            return (b.distance || 0) - (a.distance || 0);
        })
        .slice(0, 3)
        .map((result, index) => {
          const athlete = athletes.find(a => a.id === result.athleteId);
          return { ...result, athlete, position: index + 1 };
        });
      return { ...event, winners };
    })
    .filter(event => event.winners.length > 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Card className="no-print">
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Senarai Pemenang untuk Cetakan</CardTitle>
            <CardDescription>Halaman ini menyediakan senarai pemenang untuk setiap acara. Klik butang cetak untuk mendapatkan salinan.</CardDescription>
          </div>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Cetak
          </Button>
        </CardHeader>
      </Card>
      <div className="printable-area space-y-8 mt-6">
        <div className="text-center printable-content">
          <h1 className="text-2xl font-bold">Senarai Keputusan Pemenang</h1>
          <p className="text-muted-foreground">Kejohanan Olahraga Tahunan Sekolah</p>
          <hr className="my-4" />
        </div>
        {eventsWithWinners.map((event) => (
          <div key={event.id} className="printable-content break-inside-avoid">
            <h2 className="text-xl font-bold mb-2">{event.name} - {event.category}</h2>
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
                  {event.winners.map((result) => (
                    result.athlete ? (
                      <TableRow key={result.athleteId}>
                        <TableCell className="font-bold text-lg">
                          <div className="flex items-center gap-2">
                            <Award className={cn("h-6 w-6", medalColors[result.position])} />
                            {result.position}
                          </div>
                        </TableCell>
                        <TableCell>
                           <div className="flex items-center gap-2">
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
                                {event.type === 'Balapan' ? result.time?.toFixed(2) : result.distance?.toFixed(2)}
                            </div>
                        </TableCell>
                      </TableRow>
                    ) : null
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
