
'use client';

import { useState, useContext, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppContext } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { ListChecks, User, Info, LogIn, LogOut } from 'lucide-react';
import type { Event, SportsHouse } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { sportsHouses } from '@/lib/data';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const registrationSchema = z.object({
  house: z.string({ required_error: 'Sila pilih rumah sukan.' }),
  athleteId: z.string({ required_error: 'Sila pilih seorang atlet.' }),
  eventIds: z.array(z.string()).optional(),
});

type RegistrationFormValues = z.infer<typeof registrationSchema>;

const MAX_INDIVIDUAL_EVENTS = 3;
const MAX_GROUP_EVENTS = 2;

// Simple password mapping for house captains
const housePasswords: Record<SportsHouse, string> = {
  'Murphy': 'murphy123',
  'Heyden': 'heyden123',
  'Weber': 'weber123',
  'Maccarty': 'maccarty123',
};

export default function RegisterAthletePage() {
  const { athletes, events, results, updateResult } = useContext(AppContext);
  const { toast } = useToast();

  const [loggedInHouse, setLoggedInHouse] = useState<SportsHouse | null>(null);
  const [houseToLogin, setHouseToLogin] = useState<SportsHouse | ''>('');
  const [password, setPassword] = useState('');
  
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      house: '',
      athleteId: '',
      eventIds: [],
    },
  });

  const selectedHouse = form.watch('house');
  const selectedAthleteId = form.watch('athleteId');

  const filteredAthletes = useMemo(() => {
    if (!selectedHouse) return [];
    return athletes.filter(a => a.house === selectedHouse);
  }, [selectedHouse, athletes]);

  const selectedAthlete = useMemo(() => {
    return athletes.find(a => a.id === selectedAthleteId);
  }, [selectedAthleteId, athletes]);

  const { registeredEvents, individualCount, groupCount } = useMemo(() => {
    if (!selectedAthleteId) {
      return { registeredEvents: [], individualCount: 0, groupCount: 0 };
    }
    const registered = results
      .filter(r => r.athleteId === selectedAthleteId)
      .map(r => events.find(e => e.id === r.eventId))
      .filter((e): e is Event => e !== undefined);
    
    const individual = registered.filter(e => !e.name.toLowerCase().includes('ganti')).length;
    const group = registered.filter(e => e.name.toLowerCase().includes('ganti')).length;

    return { registeredEvents: registered, individualCount: individual, groupCount: group };
  }, [selectedAthleteId, results, events]);

  const availableEvents = useMemo(() => {
    const registeredEventIds = new Set(registeredEvents.map(e => e.id));
    return events.filter(e => !registeredEventIds.has(e.id));
  }, [registeredEvents, events]);

  useEffect(() => {
      if (loggedInHouse) {
          form.setValue('house', loggedInHouse);
      }
  }, [loggedInHouse, form]);

  useEffect(() => {
    form.reset({
      house: selectedHouse,
      athleteId: '',
      eventIds: []
    });
  }, [selectedHouse, form]);

  useEffect(() => {
    form.setValue('eventIds', []);
  }, [selectedAthleteId, form]);


  const watchedEventIds = form.watch('eventIds', []);
  
  const canSelectIndividual = individualCount + watchedEventIds.filter(id => {
      const event = events.find(e => e.id === id);
      return event && !event.name.toLowerCase().includes('ganti');
    }).length < MAX_INDIVIDUAL_EVENTS;

  const canSelectGroup = groupCount + watchedEventIds.filter(id => {
      const event = events.find(e => e.id === id);
      return event && event.name.toLowerCase().includes('ganti');
    }).length < MAX_GROUP_EVENTS;


  function onSubmit(data: RegistrationFormValues) {
    if (!data.eventIds || data.eventIds.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Tiada Acara Dipilih',
        description: 'Sila pilih sekurang-kurangnya satu acara untuk didaftarkan.',
      });
      return;
    }

    data.eventIds.forEach(eventId => {
        updateResult(eventId, data.athleteId, { time: null, distance: null, position: null });
    });

    toast({
      title: 'Pendaftaran Berjaya',
      description: `${selectedAthlete?.name} telah berjaya didaftarkan untuk ${data.eventIds.length} acara baharu.`,
    });
    
    form.reset({
      house: data.house,
      athleteId: data.athleteId,
      eventIds: []
    });
  }

  function handleLogin(e: React.FormEvent) {
      e.preventDefault();
      if (!houseToLogin) {
          toast({ variant: 'destructive', title: 'Sila pilih rumah sukan.' });
          return;
      }
      if (housePasswords[houseToLogin] === password) {
          setLoggedInHouse(houseToLogin);
          setPassword('');
          toast({ title: 'Log Masuk Berjaya', description: `Selamat datang, Ketua Rumah ${houseToLogin}` });
      } else {
          toast({ variant: 'destructive', title: 'Log Masuk Gagal', description: 'Kata laluan salah. Sila cuba lagi.' });
      }
  }

  function handleLogout() {
      setLoggedInHouse(null);
      setHouseToLogin('');
      toast({ title: 'Log Keluar Berjaya' });
  }

  if (!loggedInHouse) {
      return (
          <Card className="max-w-md mx-auto">
              <CardHeader>
                  <CardTitle>Log Masuk Ketua Rumah Sukan</CardTitle>
                  <CardDescription>Sila log masuk untuk mendaftarkan atlet.</CardDescription>
              </CardHeader>
              <CardContent>
                  <form onSubmit={handleLogin} className="space-y-4">
                      <div className="space-y-2">
                          <Label>Rumah Sukan</Label>
                          <Select onValueChange={(val: SportsHouse) => setHouseToLogin(val)} value={houseToLogin}>
                              <SelectTrigger>
                                  <SelectValue placeholder="Pilih rumah sukan" />
                              </SelectTrigger>
                              <SelectContent>
                                  {sportsHouses.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                              </SelectContent>
                          </Select>
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="password">Kata Laluan</Label>
                          <Input
                              id="password"
                              type="password"
                              value={password}
                              onChange={e => setPassword(e.target.value)}
                              placeholder="••••••••"
                          />
                      </div>
                      <Button type="submit" className="w-full">
                          <LogIn className="mr-2 h-4 w-4" /> Log Masuk
                      </Button>
                  </form>
              </CardContent>
          </Card>
      );
  }


  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Pendaftaran Atlet untuk Acara</CardTitle>
          <CardDescription>Anda log masuk sebagai Ketua Rumah <span className="font-bold text-primary">{loggedInHouse}</span>.</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Log Keluar
        </Button>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
                <FormField
                control={form.control}
                name="house"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel className="text-lg font-semibold">Rumah Sukan</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value={loggedInHouse}>{loggedInHouse}</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                
                <FormField
                control={form.control}
                name="athleteId"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel className="text-lg font-semibold">Langkah 1: Pilih Atlet</FormLabel>
                    <Select 
                        onValueChange={field.onChange} 
                        value={field.value} 
                        disabled={!selectedHouse}
                    >
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder={!selectedHouse ? "Pilih rumah sukan dahulu" : "-- Pilih nama atlet --"} />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {filteredAthletes.map((athlete) => (
                            <SelectItem key={athlete.id} value={athlete.id}>
                            {athlete.name}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>


            {selectedAthleteId && (
              <div className="space-y-8 animate-in fade-in-50">
                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-2">Status Pendaftaran Semasa untuk {selectedAthlete?.name}</h3>
                  <div className="p-4 border rounded-lg bg-muted/50 space-y-4">
                    <div>
                        <h4 className="font-medium mb-2">Acara Telah Didaftar ({registeredEvents.length})</h4>
                        {registeredEvents.length > 0 ? (
                           <ul className="space-y-1 list-disc list-inside text-muted-foreground">
                            {registeredEvents.map(event => (
                                <li key={event.id}>{event.name} - {event.category}</li>
                            ))}
                           </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">Tiada acara didaftarkan lagi.</p>
                        )}
                    </div>
                     <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="p-2 border rounded-md bg-background">
                            <p className="font-bold text-2xl">{individualCount}/{MAX_INDIVIDUAL_EVENTS}</p>
                            <p className="text-sm text-muted-foreground">Acara Individu</p>
                        </div>
                        <div className="p-2 border rounded-md bg-background">
                            <p className="font-bold text-2xl">{groupCount}/{MAX_GROUP_EVENTS}</p>
                            <p className="text-sm text-muted-foreground">Acara Kumpulan</p>
                        </div>
                     </div>
                  </div>
                </div>

                <Separator />

                <div>
                   <FormLabel className="text-lg font-semibold">Langkah 2: Pilih Acara Baru</FormLabel>
                   <p className="text-sm text-muted-foreground mb-4">Pilih acara yang tersedia untuk didaftarkan.</p>

                   {(individualCount >= MAX_INDIVIDUAL_EVENTS && groupCount >= MAX_GROUP_EVENTS) ? (
                        <Alert variant="default" className="bg-yellow-100 dark:bg-yellow-900/30 border-yellow-500 text-yellow-800 dark:text-yellow-200">
                          <Info className="h-4 w-4 !text-yellow-800 dark:!text-yellow-200" />
                          <AlertTitle>Had Pendaftaran Penuh</AlertTitle>
                          <AlertDescription>
                            {selectedAthlete?.name} telah mencapai had maksimum pendaftaran acara.
                          </AlertDescription>
                        </Alert>
                   ) : (
                    <FormField
                    control={form.control}
                    name="eventIds"
                    render={() => (
                      <FormItem className="space-y-3">
                         <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {availableEvents.map((item) => {
                              const isGroupEvent = item.name.toLowerCase().includes('ganti');
                              const isDisabled = (isGroupEvent && !canSelectGroup) || (!isGroupEvent && !canSelectIndividual);

                              return (
                                <FormField
                                  key={item.id}
                                  control={form.control}
                                  name="eventIds"
                                  render={({ field }) => {
                                    return (
                                      <FormItem
                                        key={item.id}
                                        className={`flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 ${isDisabled ? 'bg-muted/50 cursor-not-allowed' : ''}`}
                                      >
                                        <FormControl>
                                          <Checkbox
                                            checked={field.value?.includes(item.id)}
                                            onCheckedChange={(checked) => {
                                              if (isDisabled && checked) return;
                                              return checked
                                                ? field.onChange([...(field.value || []), item.id])
                                                : field.onChange(
                                                    field.value?.filter(
                                                      (value) => value !== item.id
                                                    )
                                                  )
                                            }}
                                            disabled={isDisabled && !field.value?.includes(item.id)}
                                          />
                                        </FormControl>
                                        <div className={`space-y-1 leading-none ${isDisabled ? 'text-muted-foreground' : ''}`}>
                                          <FormLabel>
                                            {item.name}
                                          </FormLabel>
                                          <p className="text-xs text-muted-foreground">
                                            {item.category} ({isGroupEvent ? "Kumpulan" : "Individu"})
                                          </p>
                                        </div>
                                      </FormItem>
                                    )
                                  }}
                                />
                              )
                            })}
                         </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   )}
                </div>

                <Button type="submit" className="w-full" disabled={!selectedAthleteId || (watchedEventIds?.length || 0) === 0}>
                    <ListChecks className="mr-2 h-4 w-4" /> Daftar Atlet untuk Acara Dipilih
                </Button>
              </div>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
