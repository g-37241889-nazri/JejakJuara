
'use client';

import { useState, useContext } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { AppContext } from '@/context/AppContext';

const attemptSchema = z.object({
  value: z.coerce.number().optional(),
  isFoul: z.boolean().default(false),
});

const fieldResultSchema = z.object({
  eventId: z.string({ required_error: 'Sila pilih acara.' }),
  athleteId: z.string({ required_error: 'Sila pilih peserta.' }),
  attempt1: attemptSchema,
  attempt2: attemptSchema,
  attempt3: attemptSchema,
  attempt4: attemptSchema,
  attempt5: attemptSchema,
  attempt6: attemptSchema,
}).refine(data => {
    const attempts = [data.attempt1, data.attempt2, data.attempt3, data.attempt4, data.attempt5, data.attempt6];
    return attempts.some(attempt => !attempt.isFoul && attempt.value && attempt.value > 0);
}, {
    message: "Sila masukkan sekurang-kurangnya satu percubaan yang sah (tidak batal dan mempunyai nilai).",
    path: ["attempt1"],
});


const adminPassword = "admin123";

export default function FieldEventsPage() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const { toast } = useToast();
  const { athletes, events, updateResult } = useContext(AppContext);

  const form = useForm<z.infer<typeof fieldResultSchema>>({
    resolver: zodResolver(fieldResultSchema),
    defaultValues: {
        eventId: '',
        athleteId: '',
        attempt1: { isFoul: false },
        attempt2: { isFoul: false },
        attempt3: { isFoul: false },
        attempt4: { isFoul: false },
        attempt5: { isFoul: false },
        attempt6: { isFoul: false },
    }
  });

  const watchAttempts = form.watch(['attempt1', 'attempt2', 'attempt3', 'attempt4', 'attempt5', 'attempt6']);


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
    ]
    .filter(v => !v.isFoul && v.value && v.value > 0)
    .map(v => v.value as number);


    if (attempts.length === 0) {
        toast({
            variant: 'destructive',
            title: "Tiada Data Sah",
            description: "Sila masukkan sekurang-kurangnya satu keputusan percubaan yang sah.",
        });
        return;
    }

    const bestResult = Math.max(...attempts);
    
    // This is a simplified submission. A real app would sort and assign positions.
    updateResult(values.eventId, values.athleteId, { distance: bestResult, position: 1 });

    const eventName = events.find(e => e.id === values.eventId)?.name;
    const athleteName = athletes.find(a => a.id === values.athleteId)?.name;
    toast({
      title: "Keputusan Disimpan",
      description: `Percubaan terbaik ${bestResult.toFixed(2)}m untuk ${athleteName} dalam ${eventName} telah direkodkan.`,
    });
    form.reset({
        eventId: values.eventId, // Keep event selected
        athleteId: '', // Reset athlete
        attempt1: { isFoul: false, value: undefined },
        attempt2: { isFoul: false, value: undefined },
        attempt3: { isFoul: false, value: undefined },
        attempt4: { isFoul: false, value: undefined },
        attempt5: { isFoul: false, value: undefined },
        attempt6: { isFoul: false, value: undefined },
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
    <Card className="max-w-3xl mx-auto">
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
            <div className="grid md:grid-cols-2 gap-4">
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
                    <Select onValueChange={field.onChange} value={field.value ?? ''}>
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
            </div>
            
            <div>
              <FormLabel>Jarak / Ketinggian (meter) untuk Setiap Percubaan</FormLabel>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-2">
                {([1, 2, 3, 4, 5, 6] as const).map((index) => {
                    const attemptName = `attempt${index}` as const;
                    const isFoul = watchAttempts[index - 1]?.isFoul;
                    return (
                        <div key={attemptName} className="p-3 border rounded-lg space-y-2">
                             <Label>Percubaan {index}</Label>
                            <FormField
                                control={form.control}
                                name={`${attemptName}.value`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormControl>
                                        <Input 
                                            type="number" 
                                            step="0.01" 
                                            placeholder="cth: 5.25" 
                                            {...field} 
                                            value={field.value ?? ''}
                                            disabled={isFoul} 
                                            className={cn(isFoul && "bg-muted/50")}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`${attemptName}.isFoul`}
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={(checked) => {
                                                field.onChange(checked);
                                                if (checked) {
                                                    form.setValue(`${attemptName}.value`, undefined);
                                                }
                                            }}
                                        />
                                    </FormControl>
                                    <FormLabel className="text-sm font-normal">
                                        Batal
                                    </FormLabel>
                                    </FormItem>
                                )}
                                />
                        </div>
                    )
                })}
              </div>
               {form.formState.errors.attempt1 && <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.attempt1.message}</p>}
            </div>

            <Button type="submit" className="w-full">Simpan Keputusan</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
