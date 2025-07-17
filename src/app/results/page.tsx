'use client';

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

const resultSchema = z.object({
  eventId: z.string({ required_error: 'Sila pilih acara.' }),
  athleteId: z.string({ required_error: 'Sila pilih peserta.' }),
  time: z.coerce.number().positive({ message: 'Masa mesti nombor positif.' }),
});

export default function ResultsPage() {
  const { toast } = useToast()

  const form = useForm<z.infer<typeof resultSchema>>({
    resolver: zodResolver(resultSchema),
  });

  function onSubmit(values: z.infer<typeof resultSchema>) {
    console.log(values);
    const eventName = events.find(e => e.id === values.eventId)?.name;
    const athleteName = athletes.find(a => a.id === values.athleteId)?.name;
    toast({
      title: "Keputusan Disimpan",
      description: `Masa ${values.time}s untuk ${athleteName} dalam ${eventName} telah direkodkan.`,
    })
    form.reset();
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Input Keputusan Perlumbaan</CardTitle>
        <CardDescription>Sediakan cara untuk penjaga masa menandakan masa penamat.</CardDescription>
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
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih acara" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {events.map((event) => (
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
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih peserta" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {athletes.map((athlete) => (
                        <SelectItem key={athlete.id} value={athlete.id}>{athlete.name} (${athlete.house})</SelectItem>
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
                    <Input type="number" step="0.01" placeholder="cth: 12.34" {...field} />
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
