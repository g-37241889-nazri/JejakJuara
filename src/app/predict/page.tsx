'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { predictAthletePerformance, type PredictAthletePerformanceOutput } from '@/ai/flows/predict-athlete-performance';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, PlusCircle, Trash2, Gauge, Sparkles, BrainCircuit } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const pastPerformanceSchema = z.object({
  eventName: z.string().min(1, 'Nama acara diperlukan'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tarikh mesti YYYY-MM-DD'),
  time: z.coerce.number().positive('Masa mesti positif'),
});

const predictionSchema = z.object({
  athleteName: z.string().min(1, 'Nama atlet diperlukan'),
  upcomingEventName: z.string().min(1, 'Nama acara akan datang diperlukan'),
  pastPerformances: z.array(pastPerformanceSchema).min(1, 'Perlukan sekurang-kurangnya satu rekod prestasi lepas'),
});

type PredictionFormValues = z.infer<typeof predictionSchema>;

export default function PredictPage() {
  const [prediction, setPrediction] = useState<PredictAthletePerformanceOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<PredictionFormValues>({
    resolver: zodResolver(predictionSchema),
    defaultValues: {
      athleteName: '',
      upcomingEventName: '',
      pastPerformances: [{ eventName: '100m Lari Pecut', date: '2023-08-15', time: 12.5 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'pastPerformances',
  });

  const onSubmit = async (data: PredictionFormValues) => {
    setIsLoading(true);
    setPrediction(null);
    try {
      const result = await predictAthletePerformance(data);
      setPrediction(result);
    } catch (error) {
      console.error('Prediction failed:', error);
      toast({
        variant: 'destructive',
        title: 'Ramalan Gagal',
        description: 'Terdapat ralat semasa membuat ramalan. Sila cuba lagi.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getConfidenceBadgeVariant = (level?: string): 'default' | 'secondary' | 'destructive' => {
    switch (level?.toLowerCase()) {
      case 'high':
        return 'default';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Ramalan Prestasi Atlet</CardTitle>
          <CardDescription>Masukkan data atlet untuk mendapatkan ramalan prestasi yang dijana oleh AI.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="athleteName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Atlet</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: Ahmad Faizal" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="upcomingEventName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Acara Akan Datang</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: 200m Lari Pecut" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <FormLabel>Prestasi Lepas</FormLabel>
                <div className="space-y-4 mt-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-7 gap-2 items-start p-3 border rounded-lg">
                      <FormField
                        control={form.control}
                        name={`pastPerformances.${index}.eventName`}
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel className="text-xs">Acara</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="100m" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`pastPerformances.${index}.date`}
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel className="text-xs">Tarikh</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="YYYY-MM-DD" />
                            </FormControl>
                             <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`pastPerformances.${index}.time`}
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel className="text-xs">Masa (s)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.01" {...field} placeholder="12.5" />
                            </FormControl>
                             <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="button" variant="ghost" size="icon" className="mt-6" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                 <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => append({ eventName: '', date: '', time: 0 })}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Tambah Prestasi
                  </Button>
              </div>

              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Buat Ramalan
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Keputusan Ramalan AI</CardTitle>
          <CardDescription>Hasil ramalan akan dipaparkan di sini.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          {isLoading && <Loader2 className="h-16 w-16 animate-spin text-primary" />}
          {!isLoading && !prediction && (
            <div className="text-center text-muted-foreground">
                <BrainCircuit className="mx-auto h-12 w-12" />
                <p className="mt-2">Sedia untuk menerima ramalan AI.</p>
            </div>
          )}
          {prediction && (
             <div className="w-full space-y-6 animate-in fade-in-50 duration-500">
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-4 bg-secondary rounded-lg">
                        <p className="text-sm text-muted-foreground">Jangkaan Masa</p>
                        <p className="text-4xl font-bold font-mono">{prediction.predictedTime.toFixed(2)}s</p>
                    </div>
                    <div className="p-4 bg-secondary rounded-lg">
                        <p className="text-sm text-muted-foreground">Jangkaan Kedudukan</p>
                        <p className="text-4xl font-bold">{prediction.predictedRank}</p>
                    </div>
                </div>
                <div className="p-4 bg-secondary rounded-lg flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Gauge className="h-5 w-5" />
                        <span className="font-medium">Tahap Keyakinan</span>
                    </div>
                    <Badge variant={getConfidenceBadgeVariant(prediction.confidenceLevel)}>{prediction.confidenceLevel}</Badge>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Rasional</h4>
                  <p className="text-sm text-muted-foreground bg-secondary p-4 rounded-lg border">{prediction.rationale}</p>
                </div>
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
