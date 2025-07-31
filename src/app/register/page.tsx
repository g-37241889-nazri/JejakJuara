
'use client';

import { useState, useContext, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from '@/components/ui/checkbox';
import { AppContext } from '@/context/AppContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Event, SportsHouse } from '@/lib/types';
import { sportsHouses } from '@/lib/data';

const createRegisterSchema = (events: Event[]) => z.object({
  athleteId: z.string({ required_error: 'Sila pilih seorang atlet.' }).min(1, 'Sila pilih seorang atlet.'),
  eventId: z.array(z.string()).optional().default([]),
}).refine(data => {
  if (!data.eventId) return true;
  const selectedEvents = events.filter(e => data.eventId.includes(e.id));
  const individualTrack = selectedEvents.filter(e => e.type === 'Balapan' && !e.name.includes('Berganti-ganti')).length;
  return individualTrack <= 2;
}, {
    message: "Hanya 2 acara balapan individu dibenarkan.",
    path: ['eventId'],
}).refine(data => {
  if (!data.eventId) return true;
  const selectedEvents = events.filter(e => data.eventId.includes(e.id) && e.type === 'Balapan' && e.name.includes('Berganti-ganti')).length;
  return selectedEvents <= 2;
}, {
    message: "Hanya 2 acara balapan berkumpulan dibenarkan.",
    path: ['eventId'],
}).refine(data => {
    if (!data.eventId) return true;
    const selectedEvents = events.filter(e => data.eventId.includes(e.id));
    const fieldEvents = selectedEvents.filter(e => e.type === 'Padang').length;
    return fieldEvents <= 1;
}, {
    message: "Hanya 1 acara padang dibenarkan.",
    path: ['eventId'],
});


export default function RegisterPage() {
  const { toast } = useToast();
  const { athletes, events, addResult } = useContext(AppContext);
  const [selectedHouse, setSelectedHouse] = useState<SportsHouse | ''>('');
  
  const registerSchema = createRegisterSchema(events);

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      eventId: [],
      athleteId: '',
    },
  });

  const watchAthleteId = form.watch('athleteId');

  useEffect(() => {
    form.reset({ athleteId: '', eventId: [] });
  }, [selectedHouse, form]);


  function onIndividualSubmit(values: z.infer<typeof registerSchema>) {
    const athlete = athletes.find(a => a.id === values.athleteId);
    if (!athlete) {
        toast({
            variant: 'destructive',
            title: 'Atlet tidak ditemui',
        });
        return;
    }
    
    values.eventId?.forEach(eventId => {
        addResult({
            eventId: eventId,
            athleteId: values.athleteId,
            position: 0, // Placeholder, will be updated when results are in
        });
    });

    toast({
      title: "Pendaftaran Berjaya",
      description: `${athlete.name} telah berjaya didaftarkan untuk ${values.eventId?.length} acara.`,
    });
    form.reset({
        athleteId: '',
        eventId: []
    });
    setSelectedHouse('');
  }

  const filteredAthletes = selectedHouse ? athletes.filter(a => a.house === selectedHouse) : [];

  const individualTrackEvents = events.filter(e => e.type === 'Balapan' && !e.name.includes('Berganti-ganti'));
  const groupTrackEvents = events.filter(e => e.type === 'Balapan' && e.name.includes('Berganti-ganti'));
  const fieldEvents = events.filter(e => e.type === 'Padang');

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Pendaftaran Peserta</CardTitle>
        <CardDescription>Pilih rumah sukan, kemudian atlet, dan daftarkan mereka untuk acara.</CardDescription>
      </CardHeader>
      <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onIndividualSubmit)} className="space-y-6">
                
                <FormItem>
                  <FormLabel>Langkah 1: Pilih Rumah Sukan</FormLabel>
                   <Select onValueChange={(value: SportsHouse | '') => setSelectedHouse(value)} value={selectedHouse}>
                      <FormControl>
                      <SelectTrigger>
                          <SelectValue placeholder="Pilih rumah sukan" />
                      </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                      {sportsHouses.map((house) => (
                          <SelectItem key={house} value={house}>{house}</SelectItem>
                      ))}
                      </SelectContent>
                  </Select>
                </FormItem>
                
                {selectedHouse && (
                <FormField
                  control={form.control}
                  name="athleteId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Langkah 2: Pilih Peserta</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={!selectedHouse}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih atlet" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {filteredAthletes.length > 0 ? (
                                    filteredAthletes.map((athlete) => (
                                        <SelectItem key={athlete.id} value={athlete.id}>{athlete.name}</SelectItem>
                                    ))
                                ) : (
                                    <SelectItem value="no-athlete" disabled>Tiada atlet ditemui untuk rumah ini</SelectItem>
                                )}
                            </SelectContent>
                        </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                )}

                {watchAthleteId && (
                <FormField
                  control={form.control}
                  name="eventId"
                  render={({ field }) => (
                    <FormItem>
                      <div className="mb-4">
                        <FormLabel className="text-base">Langkah 3: Pilih Acara</FormLabel>
                         <p className="text-sm text-muted-foreground">Had: 2 Balapan Individu, 2 Balapan Kumpulan, 1 Padang.</p>
                      </div>
                      <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Acara Balapan (Individu)</h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
                                {individualTrackEvents.map((item) => (
                                    <FormField
                                    key={item.id}
                                    control={form.control}
                                    name="eventId"
                                    render={({ field }) => {
                                        return (
                                        <FormItem
                                            key={item.id}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                            <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(item.id)}
                                                onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...(field.value ?? []), item.id])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                        (value) => value !== item.id
                                                        )
                                                    )
                                                }}
                                            />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                            {item.name} - {item.category}
                                            </FormLabel>
                                        </FormItem>
                                        )
                                    }}
                                    />
                                ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Acara Balapan (Berkumpulan)</h4>
                             <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
                                {groupTrackEvents.map((item) => (
                                    <FormField
                                    key={item.id}
                                    control={form.control}
                                    name="eventId"
                                    render={({ field }) => {
                                        return (
                                        <FormItem
                                            key={item.id}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                            <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(item.id)}
                                                onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...(field.value ?? []), item.id])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                        (value) => value !== item.id
                                                        )
                                                    )
                                                }}
                                            />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                            {item.name} - {item.category}
                                            </FormLabel>
                                        </FormItem>
                                        )
                                    }}
                                    />
                                ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Acara Padang</h4>
                             <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
                                {fieldEvents.map((item) => (
                                    <FormField
                                    key={item.id}
                                    control={form.control}
                                    name="eventId"
                                    render={({ field }) => {
                                        return (
                                        <FormItem
                                            key={item.id}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                            <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(item.id)}
                                                onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...(field.value ?? []), item.id])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                        (value) => value !== item.id
                                                        )
                                                    )
                                                }}
                                            />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                            {item.name} - {item.category}
                                            </FormLabel>
                                        </FormItem>
                                        )
                                    }}
                                    />
                                ))}
                            </div>
                          </div>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                )}

                <Button type="submit" className="w-full" disabled={!watchAthleteId}>Daftar Peserta</Button>
              </form>
            </Form>
      </CardContent>
    </Card>
  );
}
