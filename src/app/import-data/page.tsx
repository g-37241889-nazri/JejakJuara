
'use client';

import { useState, useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, Download, LogIn, LogOut } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppContext } from '@/context/AppContext';
import type { Athlete } from '@/lib/types';
import { Label } from '@/components/ui/label';


const adminPassword = "admin123";

export default function ImportDataPage() {
  const { toast } = useToast();
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const { athletes, setAthletes } = useContext(AppContext);
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  
  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (event.target.files) {
      setCsvFile(event.target.files[0]);
    }
  }

  function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password === adminPassword) {
      setIsAdmin(true);
      setPassword('');
      toast({
        title: "Login Berjaya",
        description: "Anda kini boleh mengimport data.",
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
    });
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

      const newAthletes: Athlete[] = lines.map((line, index) => {
        const [name, year, house] = line.trim().split(',');
        return {
          id: `csv${Date.now()}-${index}`, // Simple unique ID
          name: name,
          year: year as any,
          house: house as any,
        };
      });

      // Combine with existing athletes, overwrite if ID exists or add if new
      const updatedAthletes = [...athletes];
      newAthletes.forEach(newAthlete => {
          const existingIndex = updatedAthletes.findIndex(a => a.name.toLowerCase() === newAthlete.name.toLowerCase()); // Avoid duplicates by name
          if (existingIndex > -1) {
              // updatedAthletes[existingIndex] = newAthlete; // Option to update existing
          } else {
              updatedAthletes.push(newAthlete);
          }
      });
      
      setAthletes(updatedAthletes);

      toast({
        title: 'Import Berjaya',
        description: `${newAthletes.length} peserta telah berjaya diimport dari fail CSV.`,
      });
      setCsvFile(null);
      // Reset file input
      const fileInput = document.getElementById('csv-file-input') as HTMLInputElement;
      if(fileInput) fileInput.value = '';

    };
    reader.readAsText(csvFile);
  }

  function downloadSampleCsv() {
    const csvContent = "data:text/csv;charset=utf-8,nama,tahun,rumah_sukan\nAhmad Faizal,Tahun 5,Murphy\nSiti Nurhaliza,Tahun 6,Heyden\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "contoh_peserta.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  if (!isAdmin) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Akses Admin Diperlukan</CardTitle>
          <CardDescription>Sila masukkan kata laluan admin untuk mengimport data peserta.</CardDescription>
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
            <CardTitle>Import Data Peserta</CardTitle>
            <CardDescription>Import data peserta secara pukal menggunakan fail CSV.</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" /> Log Keluar
        </Button>
      </CardHeader>
      <CardContent>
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
                                <TableCell>Murphy</TableCell>
                            </TableRow>
                             <TableRow>
                                <TableCell>Siti Nurhaliza</TableCell>
                                <TableCell>Tahun 6</TableCell>
                                <TableCell>Heyden</TableCell>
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
      </CardContent>
    </Card>
  );
}
