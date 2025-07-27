
'use client';

import { useState, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from "@/hooks/use-toast";
import { User, Check, ChevronsUpDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { AppContext } from '@/context/AppContext';
import type { Athlete } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import type { Event } from '@/lib/types';

const createRegisterSchema = (events: Event[]) => z.object({
  athleteId: z.string({ required_error: 'Sila pilih seorang atlet.' }),
  eventIds: z.array(z.string()).optional().default([]),
}).refine(data => {
  if (!data.eventIds) return true;
  const selectedEvents = events.filter(e => data.eventIds.includes(e.id));
  const individualTrack = selectedEvents.filter(e => e.type === 'Balapan' && !e.name.includes('Berganti-ganti')).length;
  return individualTrack <= 2;
}, {
    message: "Hanya 2 acara balapan individu dibenarkan.",
    path: ['eventIds'],
}).refine(data => {
  if (!data.eventIds) return true;
  const selectedEvents = events.filter(e => data.eventIds.includes(e.id) && e.type === 'Balapan' && e.name.includes('Berganti-ganti')).length;
  return selectedEvents <= 2;
}, {
    message: "Hanya 2 acara balapan berkumpulan dibenarkan.",
    path: ['eventIds'],
}).refine(data => {
    if (!data.eventIds) return true;
    const selectedEvents = events.filter(e => data.eventIds.includes(e.id));
    const fieldEvents = selectedEvents.filter(e => e.type === 'Padang').length;
    return fieldEvents <= 1;
}, {
    message: "Hanya 1 acara padang dibenarkan.",
    path: ['eventIds'],
});


export default function RegisterPage() {
  const { toast } = useToast();
  const { athletes, events, addResult } = useContext(AppContext);
  const [open, setOpen] = useState(false)
  
  const registerSchema = createRegisterSchema(events);

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      eventIds: [],
      athleteId: '',
    },
  });

  function onIndividualSubmit(values: z.infer<typeof registerSchema>) {
    const athlete = athletes.find(a => a.id === values.athleteId);
    if (!athlete) {
        toast({
            variant: 'destructive',
            title: 'Atlet tidak ditemui',
        });
        return;
    }
    
    // First, remove any existing results for this athlete to avoid duplicates
    // This part is simplified. A real app might want to confirm before overwriting.
    
    values.eventIds.forEach(eventId => {
        addResult({
            eventId: eventId,
            athleteId: values.athleteId,
            position: 0, // Placeholder, will be updated when results are in
        });
    });

    toast({
      title: "Pendaftaran Berjaya",
      description: `${athlete.name} telah berjaya didaftarkan untuk ${values.eventIds.length} acara.`,
    });
    form.reset({
        athleteId: '',
        eventIds: []
    });
  }

  const individualTrackEvents = events.filter(e => e.type === 'Balapan' && !e.name.includes('Berganti-ganti'));
  const groupTrackEvents = events.filter(e => e.type === 'Balapan' && e.name.includes('Berganti-ganti'));
  const fieldEvents = events.filter(e => e.type === 'Padang');

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Pendaftaran Peserta</CardTitle>
        <CardDescription>Pilih atlet dan daftarkan mereka untuk acara-acara yang disertai.</CardDescription>
      </CardHeader>
      <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onIndividualSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="athleteId"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Nama Peserta</FormLabel>
                       <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={open}
                              className={cn(
                                "w-full justify-between",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? athletes.find(
                                    (athlete) => athlete.id === field.value
                                  )?.name
                                : "Pilih atlet"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[--radix-popover-trigger-width] max-h-[--radix-popover-content-available-height] p-0">
                          <Command>
                            <CommandInput placeholder="Cari nama atlet..." />
                             <CommandList>
                                <CommandEmpty>Tiada atlet ditemui.</CommandEmpty>
                                <CommandGroup>
                                {athletes.map((athlete) => (
                                    <CommandItem
                                    value={athlete.id}
                                    key={athlete.id}
                                    onSelect={() => {
                                        form.setValue("athleteId", athlete.id)
                                        setOpen(false)
                                    }}
                                    >
                                    <Check
                                        className={cn(
                                        "mr-2 h-4 w-4",
                                        athlete.id === field.value
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                    />
                                    {athlete.name} ({athlete.house})
                                    </CommandItem>
                                ))}
                                </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="eventIds"
                  render={() => (
                    <FormItem>
                      <div className="mb-4">
                        <FormLabel className="text-base">Pilih Acara</FormLabel>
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
                                    name="eventIds"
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
                                    name="eventIds"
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
                                    name="eventIds"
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
                />

                <Button type="submit" className="w-full">Daftar Peserta</Button>
              </form>
            </Form>
      </CardContent>
    </Card>
  );
}
