
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from "@/hooks/use-toast";
import { athletes, events } from '@/lib/data';
import { LogIn, LogOut } from 'lucide-react';
import { Label } from '@/components/ui/label';

const fieldResultSchema = z.object({
  eventId: z.string({ required_error: 'Sila pilih acara.' }),
  athleteId: z.string({ required_error: 'Sila pilih peserta.' }),
  attempt1: z.coerce.number().optional(),
  attempt2: z.coerce.number().optional(),
  attempt3: z.coerce.number().optional(),
  attempt4: z.coerce.number().optional(),
  attempt5: z.coerce.number().optional(),
  attempt6: z.coerce.number().optional(),
}).refine(data => {
    return Object.values(data).some(val => typeof val === 'number' && val > 0);
}, {
    message: "Sila masukkan sekurang-kurangnya satu percubaan yang sah.",
    path: ["attempt1"], // Can be any of the attempt fields
});

const adminPassword = "admin123";

export default function FieldEventsPage() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const { toast } = useToast();

  const form = useForm<z.infer<typeof fieldResultSchema>>({
    resolver: zodResolver(fieldResultSchema),
  });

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

  function onSubmit(values: z.infer<typeof fieldResultSchema>) {
    const attempts = [
        values.attempt1, 
        values.attempt2, 
        values.attempt3, 
        values.attempt4, 
        values.attempt5, 
        values.attempt6
    ].filter(v => typeof v === 'number') as number[];

    if (attempts.length === 0) {
        toast({
            variant: 'destructive',
            title: "Tiada Data",
            description: "Sila masukkan sekurang-kurangnya satu keputusan percubaan.",
        });
        return;
    }

    const bestResult = Math.max(...attempts);
    
    console.log({ ...values, bestResult });

    const eventName = events.find(e => e.id === values.eventId)?.name;
    const athleteName = athletes.find(a => a.id === values.athleteId)?.name;
    toast({
      title: "Keputusan Disimpan",
      description: `Percubaan terbaik ${bestResult.toFixed(2)}m untuk ${athleteName} dalam ${eventName} telah direkodkan.`,
    });
    form.reset({
        eventId: values.eventId, // Keep event selected
        athleteId: '', // Reset athlete
        attempt1: undefined,
        attempt2: undefined,
        attempt3: undefined,
        attempt4: undefined,
        attempt5: undefined,
        attempt6: undefined,
    });
  }
  
  const fieldEvents = events.filter(e => e.type === 'Padang');

  if (!isAdmin) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Akses Admin Diperlukan</CardTitle>
          <CardDescription>Sila masukkan kata laluan admin untuk merekod keputusan acara padang.</CardDescription>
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
    );
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Input Keputusan Acara Padang</CardTitle>
          <CardDescription>Masukkan keputusan untuk acara lontar peluru, lompat jauh, dan lompat tinggi.</CardDescription>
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
                  <FormLabel>Acara Padang</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih acara" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {fieldEvents.map((event) => (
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
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih peserta" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {athletes.map((athlete) => (
                        <SelectItem key={athlete.id} value={athlete.id}>{athlete.name} ({athlete.house})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div>
              <FormLabel>Jarak / Ketinggian (meter) untuk Setiap Percubaan</FormLabel>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-2">
                {(['attempt1', 'attempt2', 'attempt3', 'attempt4', 'attempt5', 'attempt6'] as const).map((attempt, index) => (
                    <FormField
                    key={attempt}
                    control={form.control}
                    name={attempt}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel className="text-sm font-normal">Percubaan {index + 1}</FormLabel>
                        <FormControl>
                            <Input type="number" step="0.01" placeholder="cth: 5.25" {...field} value={field.value ?? ''} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                ))}
              </div>
              <FormMessage>{form.formState.errors.root?.message}</FormMessage>
            </div>

            <Button type="submit" className="w-full">Simpan Keputusan</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
