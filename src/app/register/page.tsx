'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { sportsHouses } from '@/lib/data';
import { useToast } from "@/hooks/use-toast"

const registerSchema = z.object({
  name: z.string().min(3, { message: 'Nama mesti sekurang-kurangnya 3 aksara.' }),
  year: z.string({ required_error: 'Sila pilih tahun.' }),
  house: z.enum(['Merah', 'Biru', 'Kuning', 'Hijau'], { required_error: 'Sila pilih rumah sukan.' }),
});

export default function RegisterPage() {
  const { toast } = useToast()

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
    },
  });

  function onSubmit(values: z.infer<typeof registerSchema>) {
    console.log(values);
    toast({
      title: "Pendaftaran Berjaya",
      description: `${values.name} telah berjaya didaftarkan.`,
    })
    form.reset();
  }

  const schoolYears = ["Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6"];

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Pendaftaran Peserta Baharu</CardTitle>
        <CardDescription>Sila isikan maklumat peserta di bawah.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Penuh</FormLabel>
                  <FormControl>
                    <Input placeholder="cth: Ahmad Faizal" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tahun</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih tahun" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {schoolYears.map((year) => (
                        <SelectItem key={year} value={year}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="house"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rumah Sukan</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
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
