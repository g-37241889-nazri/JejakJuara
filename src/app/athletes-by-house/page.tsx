'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { athletes, events, results, sportsHouses } from "@/lib/data";
import { User, Shield, Footprints } from "lucide-react";
import { cn } from "@/lib/utils";

const houseColors: { [key: string]: string } = {
  Merah: "bg-red-500",
  Biru: "bg-blue-500",
  Kuning: "bg-yellow-500",
  Hijau: "bg-green-500",
};

export default function AthletesByHousePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Senarai Atlet Mengikut Rumah Sukan</CardTitle>
        <CardDescription>Lihat senarai peserta dan acara yang mereka sertai untuk setiap rumah sukan.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={sportsHouses[0]} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
            {sportsHouses.map((house) => (
              <TabsTrigger key={house} value={house}>
                <div className="flex items-center gap-2">
                  <span className={cn("h-3 w-3 rounded-full", houseColors[house])} />
                  {house}
                </div>
              </TabsTrigger>
            ))}
          </TabsList>
          {sportsHouses.map((house) => {
            const houseAthletes = athletes
              .filter(a => a.house === house)
              .map(athlete => {
                const participatedEvents = results
                  .filter(r => r.athleteId === athlete.id)
                  .map(r => events.find(e => e.id === r.eventId))
                  .filter(Boolean); // Filter out undefined events
                return { ...athlete, participatedEvents };
              });

            return (
              <TabsContent key={house} value={house} className="mt-4">
                <Accordion type="multiple" className="w-full space-y-2">
                  {houseAthletes.length > 0 ? (
                    houseAthletes.map((athlete) => (
                      <AccordionItem value={athlete.id} key={athlete.id} className="border-b-0">
                        <AccordionTrigger className="bg-muted hover:bg-muted/80 px-4 py-3 rounded-md text-base font-semibold">
                          <div className="flex items-center gap-3">
                            <User className="h-5 w-5 text-primary" />
                            <span>{athlete.name}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 pl-4">
                           {athlete.participatedEvents.length > 0 ? (
                            <ul className="space-y-2 pl-5 border-l-2 border-primary/20">
                                {athlete.participatedEvents.map((event) => (
                                    event ? (
                                        <li key={event.id} className="flex items-center gap-3 text-sm text-muted-foreground">
                                            <Footprints className="h-4 w-4 text-primary/70" />
                                            <span>{event.name} - {event.category}</span>
                                        </li>
                                    ) : null
                                ))}
                            </ul>
                           ) : (
                             <p className="pl-5 text-sm text-muted-foreground">Tiada acara yang disertai.</p>
                           )}
                        </AccordionContent>
                      </AccordionItem>
                    ))
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                        <p>Tiada atlet yang didaftarkan untuk rumah sukan ini.</p>
                    </div>
                  )}
                </Accordion>
              </TabsContent>
            );
          })}
        </Tabs>
      </CardContent>
    </Card>
  );
}
