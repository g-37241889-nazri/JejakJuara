
'use client';

import { useState, useContext, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from "@/hooks/use-toast";
import { LogIn, LogOut } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { AppContext } from '@/context/AppContext';

const resultSchema = z.object({
  eventId: z.string({ required_error: 'Sila pilih acara.' }),
  athleteId: z.string({ required_error: 'Sila pilih peserta.' }),
  time: z.coerce.number().positive({ message: 'Masa mesti nombor positif.' }),
});

const adminPassword = "admin123"; // Simple hardcoded password

export default function ResultsPage() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const { toast } = useToast();
  const { athletes, events, results, updateResult } = useContext(AppContext);

  const form = useForm<z.infer<typeof resultSchema>>({
    resolver: zodResolver(resultSchema),
    defaultValues: {
        eventId: '',
        athleteId: '',
    }
  });

  const selectedEventId = form.watch('eventId');

  const registeredAthletes = useMemo(() => {
    if (!selectedEventId) return [];
    
    const registeredAthleteIds = new Set(
        results
            .filter(r => r.eventId === selectedEventId)
            .map(r => r.athleteId)
    );
    
    return athletes.filter(a => registeredAthleteIds.has(a.id));
  }, [selectedEventId, results, athletes]);


  function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password === adminPassword) {
      setIsAdmin(true);
      setPassword('');
      toast({
        title: "Login Berjaya",
        description: "Anda telah log masuk sebagai admin.",
      });
    } else {
      toast({
        variant: 'destructive',
        title: "Login Gagal",
        description: "Kata laluan salah. Sila cuba lagi.",
      });
    }
  }

  function handleLogout() {
    setIsAdmin(false);
    toast({
      title: "Log Keluar Berjaya",
      description: "Anda telah log keluar.",
    });
  }

  function onSubmit(values: z.infer<typeof resultSchema>) {
    // This is a simplified submission. A real app would sort and assign positions.
    updateResult(values.eventId, values.athleteId, { time: values.time });

    const eventName = events.find(e => e.id === values.eventId)?.name;
    const athleteName = athletes.find(a => a.id === values.athleteId)?.name;
    toast({
      title: "Keputusan Disimpan",
      description: `Masa ${values.time}s untuk ${athleteName} dalam ${eventName} telah direkodkan.`,
    })
    form.reset({
        eventId: values.eventId,
        athleteId: '',
        time: undefined,
    });
  }
  
  const trackEvents = events.filter(e => e.type === 'Balapan');

  if (!isAdmin) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Akses Admin Diperlukan</CardTitle>
          <CardDescription>Sila masukkan kata laluan admin untuk mengakses halaman ini.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Kata Laluan</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <Button type="submit" className="w-full">
              <LogIn className="mr-2 h-4 w-4" /> Log Masuk
            </Button>
          </form>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Input Keputusan Acara Balapan</CardTitle>
          <CardDescription>Sediakan cara untuk penjaga masa menandakan masa penamat.</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" /> Log Keluar
        </Button>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="eventId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Acara</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                        field.onChange(value);
                        form.resetField('athleteId');
                        form.resetField('time');
                    }} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih acara" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {trackEvents.map((event) => (
                        <SelectItem key={event.id} value={event.id}>{event.name} - {event.category}</SelectItem>
                      ))}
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
                  <FormLabel>Peserta</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value ?? ''} disabled={!selectedEventId}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={!selectedEventId ? "Pilih acara dahulu" : "Pilih peserta"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {registeredAthletes.map((athlete) => (
                        <SelectItem key={athlete.id} value={athlete.id}>{athlete.name} ({athlete.house})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Masa Penamat (saat)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="cth: 12.34" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">Simpan Keputusan</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
