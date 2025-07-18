
'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { athletes as initialAthletes, events, results, sportsHouses } from "@/lib/data";
import type { Athlete } from "@/lib/types";
import { User, Footprints, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const houseColors: { [key: string]: string } = {
  Murphy: "bg-red-500",
  Heyden: "bg-blue-500",
  Weber: "bg-yellow-500",
  Maccarty: "bg-green-500",
};

export default function AthletesByHousePage() {
  const [athletes, setAthletes] = useState<Athlete[]>(initialAthletes);
  const { toast } = useToast();

  const handleDelete = (athleteId: string) => {
    const athleteName = athletes.find(a => a.id === athleteId)?.name || 'Atlet';
    setAthletes(prev => prev.filter(athlete => athlete.id !== athleteId));
    toast({
      title: "Berjaya Dipadam",
      description: `${athleteName} telah berjaya dikeluarkan daripada senarai.`,
    });
  };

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
                  .filter(Boolean);
                return { ...athlete, participatedEvents };
              });

            return (
              <TabsContent key={house} value={house} className="mt-4">
                <Accordion type="multiple" className="w-full space-y-2">
                  {houseAthletes.length > 0 ? (
                    houseAthletes.map((athlete) => (
                      <AccordionItem value={athlete.id} key={athlete.id} className="border-b-0">
                        <div className="flex items-center gap-2 bg-muted rounded-md pr-2">
                          <AccordionTrigger className="flex-1 bg-transparent hover:bg-transparent px-4 py-3 text-base font-semibold">
                            <div className="flex items-center gap-3">
                              <User className="h-5 w-5 text-primary" />
                              <span>{athlete.name}</span>
                            </div>
                          </AccordionTrigger>
                           <AlertDialog>
                            <AlertDialogTrigger asChild>
                               <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                                <Trash2 className="h-4 w-4" />
                               </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Adakah anda pasti?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tindakan ini tidak boleh dibuat asal. Ini akan memadamkan rekod atlet {athlete.name} secara kekal.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(athlete.id)}>Padam</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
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
