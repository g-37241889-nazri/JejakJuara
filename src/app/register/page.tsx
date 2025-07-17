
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
import { sportsHouses } from '@/lib/data';
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, UploadCloud, Download } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const registerSchema = z.object({
  name: z.string().min(3, { message: 'Nama mesti sekurang-kurangnya 3 aksara.' }),
  year: z.string({ required_error: 'Sila pilih tahun.' }),
  house: z.enum(['Merah', 'Biru', 'Kuning', 'Hijau'], { required_error: 'Sila pilih rumah sukan.' }),
});

export default function RegisterPage() {
  const { toast } = useToast();
  const [csvFile, setCsvFile] = useState<File | null>(null);

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
    },
  });

  function onIndividualSubmit(values: z.infer<typeof registerSchema>) {
    console.log(values);
    toast({
      title: "Pendaftaran Berjaya",
      description: `${values.name} telah berjaya didaftarkan.`,
    });
    form.reset();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (event.target.files) {
      setCsvFile(event.target.files[0]);
    }
  }

  function handleBulkSubmit() {
    if (!csvFile) {
      toast({
        variant: 'destructive',
        title: 'Tiada Fail Dipilih',
        description: 'Sila pilih fail CSV untuk dimuat naik.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      // Basic CSV parsing. Assumes no commas in names.
      const lines = text.split('\n').filter(line => line.trim() !== '');
      const headers = lines.shift()?.trim().split(',');
      if (!headers || headers.join(',') !== 'nama,tahun,rumah_sukan') {
        toast({
          variant: 'destructive',
          title: 'Format CSV Tidak Sah',
          description: 'Sila pastikan pengepala CSV adalah: nama,tahun,rumah_sukan',
        });
        return;
      }

      const participants = lines.map(line => {
        const data = line.trim().split(',');
        return {
          name: data[0],
          year: data[1],
          house: data[2],
        };
      });

      console.log('Peserta yang diimport:', participants);
      toast({
        title: 'Import Berjaya',
        description: `${participants.length} peserta telah berjaya diimport dari fail CSV.`,
      });
      setCsvFile(null);
      // Reset file input
      const fileInput = document.getElementById('csv-file-input') as HTMLInputElement;
      if(fileInput) fileInput.value = '';

    };
    reader.readAsText(csvFile);
  }

  function downloadSampleCsv() {
    const csvContent = "data:text/csv;charset=utf-8,nama,tahun,rumah_sukan\nAhmad Faizal,Tahun 5,Merah\nSiti Nurhaliza,Tahun 6,Biru\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "contoh_peserta.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const schoolYears = ["Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6"];

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Pendaftaran Peserta</CardTitle>
        <CardDescription>Daftar peserta secara individu atau import secara pukal menggunakan fail CSV.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="individual" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="individual"><User className="mr-2 h-4 w-4" /> Daftar Individu</TabsTrigger>
            <TabsTrigger value="bulk"><UploadCloud className="mr-2 h-4 w-4" /> Import dari CSV</TabsTrigger>
          </TabsList>

          <TabsContent value="individual" className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onIndividualSubmit)} className="space-y-6">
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
          </TabsContent>

          <TabsContent value="bulk" className="pt-6">
            <div className="space-y-6">
              <div>
                <h3 className="font-medium">Langkah 1: Sediakan Fail CSV Anda</h3>
                <p className="text-sm text-muted-foreground mt-1">Pastikan fail CSV anda mempunyai lajur berikut: <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">nama</code>, <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">tahun</code>, dan <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">rumah_sukan</code>.</p>
                <div className="mt-4 p-4 border rounded-md bg-muted/50">
                    <p className="text-sm font-semibold">Contoh Format:</p>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>nama</TableHead>
                                <TableHead>tahun</TableHead>
                                <TableHead>rumah_sukan</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell>Ahmad Faizal</TableCell>
                                <TableCell>Tahun 5</TableCell>
                                <TableCell>Merah</TableCell>
                            </TableRow>
                             <TableRow>
                                <TableCell>Siti Nurhaliza</TableCell>
                                <TableCell>Tahun 6</TableCell>
                                <TableCell>Biru</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
                 <Button variant="outline" size="sm" onClick={downloadSampleCsv} className="mt-4">
                    <Download className="mr-2 h-4 w-4" /> Muat Turun Contoh CSV
                </Button>
              </div>
              <div className="space-y-2">
                 <h3 className="font-medium">Langkah 2: Muat Naik Fail CSV</h3>
                 <p className="text-sm text-muted-foreground mt-1">Pilih fail CSV yang telah anda sediakan.</p>
                <Input id="csv-file-input" type="file" accept=".csv" onChange={handleFileChange} className="max-w-sm file:text-primary file:font-medium" />
                {csvFile && <p className="text-sm text-muted-foreground">Fail dipilih: {csvFile.name}</p>}
              </div>

              <Button onClick={handleBulkSubmit} className="w-full" disabled={!csvFile}>
                <UploadCloud className="mr-2 h-4 w-4" /> Import Peserta
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
