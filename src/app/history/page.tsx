
'use client';

import { useState, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { PastChampionship } from '@/lib/types';
import { eventCategories } from '@/lib/types';
import { PlusCircle, Edit, Trash2, LogIn, LogOut, History, Trophy, User } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { AppContext } from '@/context/AppContext';

const recordSchema = z.object({
  year: z.coerce.number().min(1900, 'Tahun tidak sah').max(new Date().getFullYear(), 'Tahun tidak boleh melebihi tahun semasa.'),
  eventName: z.string().min(3, 'Nama acara diperlukan.'),
  category: z.enum(eventCategories, { required_error: 'Sila pilih kategori.' }),
  recordHolder: z.string().min(3, 'Nama pemegang rekod diperlukan.'),
  recordTime: z.coerce.number().optional(),
  recordDistance: z.coerce.number().optional(),
}).refine(data => data.recordTime || data.recordDistance, {
    message: "Sila masukkan sama ada Rekod Masa atau Rekod Jarak.",
    path: ["recordTime"],
});

type RecordFormValues = z.infer<typeof recordSchema>;

const adminPassword = "admin123";

export default function HistoryPage() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const { pastRecords, addPastRecord, updatePastRecord, deletePastRecord } = useContext(AppContext);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PastChampionship | null>(null);
  const { toast } = useToast();

  const form = useForm<RecordFormValues>({
    resolver: zodResolver(recordSchema),
  });

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === adminPassword) {
      setIsAdmin(true);
      setPassword('');
      toast({ title: "Login Berjaya" });
    } else {
      toast({ variant: 'destructive', title: "Login Gagal", description: "Kata laluan salah." });
    }
  };

  const handleLogout = () => setIsAdmin(false);

  const handleDialogOpen = (record: PastChampionship | null) => {
    setEditingRecord(record);
    if (record) {
      form.reset({
        ...record,
        recordTime: record.recordTime || undefined,
        recordDistance: record.recordDistance || undefined,
      });
    } else {
      form.reset({
        year: new Date().getFullYear(),
        eventName: '',
        category: undefined,
        recordHolder: '',
        recordTime: undefined,
        recordDistance: undefined,
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (data: RecordFormValues) => {
    const recordData = {
        ...data,
        recordTime: data.recordTime || undefined,
        recordDistance: data.recordDistance || undefined,
    };

    if (editingRecord) {
      updatePastRecord(editingRecord.id, recordData);
      toast({ title: 'Rekod Dikemaskini' });
    } else {
      addPastRecord(recordData);
      toast({ title: 'Rekod Ditambah' });
    }
    setIsDialogOpen(false);
    setEditingRecord(null);
  };
  
  const handleDelete = (recordId: string) => {
    deletePastRecord(recordId);
    toast({ title: 'Rekod Dipadam' });
  };

  if (!isAdmin) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Rekod Kejohanan Lepas</CardTitle>
          <CardDescription>Senarai pemegang rekod untuk acara-acara lepas. Log masuk sebagai admin untuk mengurus.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="max-w-md mx-auto my-6 p-6 border rounded-lg">
                 <form onSubmit={handleAdminLogin} className="space-y-4">
                    <h3 className="font-semibold text-center">Akses Admin</h3>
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
            </div>
          <HistoryTable records={pastRecords} isAdmin={false} onEdit={() => {}} onDelete={() => {}} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Urus Rekod Kejohanan</CardTitle>
          <CardDescription>Tambah, edit, atau padam rekod kejohanan lepas.</CardDescription>
        </div>
        <div className="flex items-center gap-4">
           <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleDialogOpen(null)}>
                <PlusCircle className="mr-2 h-4 w-4" /> Tambah Rekod
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingRecord ? 'Edit Rekod' : 'Tambah Rekod Baru'}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                    <FormField control={form.control} name="year" render={({ field }) => (
                        <FormItem><FormLabel>Tahun</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="eventName" render={({ field }) => (
                        <FormItem><FormLabel>Nama Acara</FormLabel><FormControl><Input placeholder="cth: 100m Lari Pecut" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="category" render={({ field }) => (
                        <FormItem><FormLabel>Kategori</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger></FormControl><SelectContent>{eventCategories.map(cat => (<SelectItem key={cat} value={cat}>{cat}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="recordHolder" render={({ field }) => (
                        <FormItem><FormLabel>Pemegang Rekod</FormLabel><FormControl><Input placeholder="cth: Ahmad Faizal" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="recordTime" render={({ field }) => (
                        <FormItem><FormLabel>Rekod Masa (s)</FormLabel><FormControl><Input type="number" step="0.01" placeholder="cth: 11.20" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="recordDistance" render={({ field }) => (
                        <FormItem><FormLabel>Rekod Jarak (m)</FormLabel><FormControl><Input type="number" step="0.01" placeholder="cth: 4.80" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                    {form.formState.errors.root && <FormMessage>{form.formState.errors.root.message}</FormMessage>}
                  <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="outline">Batal</Button></DialogClose>
                    <Button type="submit">{editingRecord ? 'Simpan Perubahan' : 'Tambah Rekod'}</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Log Keluar
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <HistoryTable records={pastRecords} isAdmin={true} onEdit={handleDialogOpen} onDelete={handleDelete} />
      </CardContent>
    </Card>
  );
}


interface HistoryTableProps {
    records: PastChampionship[];
    isAdmin: boolean;
    onEdit: (record: PastChampionship) => void;
    onDelete: (recordId: string) => void;
}

function HistoryTable({ records, isAdmin, onEdit, onDelete }: HistoryTableProps) {
    return (
        <div className="border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Tahun</TableHead>
                        <TableHead>Acara & Kategori</TableHead>
                        <TableHead>Pemegang Rekod</TableHead>
                        <TableHead className="text-right">Rekod</TableHead>
                        {isAdmin && <TableHead className="text-right">Tindakan</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {records.sort((a,b) => b.year - a.year).map((record) => (
                    <TableRow key={record.id}>
                        <TableCell className="font-medium flex items-center gap-2">
                            <History className="h-4 w-4 text-primary" />
                            {record.year}
                        </TableCell>
                        <TableCell>
                            <p className="font-semibold">{record.eventName}</p>
                            <p className="text-sm text-muted-foreground">{record.category}</p>
                        </TableCell>
                        <TableCell className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            {record.recordHolder}
                        </TableCell>
                        <TableCell className="text-right font-mono flex items-center justify-end gap-2">
                            <Trophy className="h-4 w-4 text-yellow-500" />
                            {record.recordTime ? `${record.recordTime.toFixed(2)}s` : ''}
                            {record.recordDistance ? `${record.recordDistance.toFixed(2)}m` : ''}
                        </TableCell>
                        {isAdmin && (
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" className="mr-2" onClick={() => onEdit(record)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Adakah anda pasti?</AlertDialogTitle>
                                            <AlertDialogDescription>Tindakan ini akan memadam rekod ini secara kekal.</AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Batal</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => onDelete(record.id)}>Padam</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </TableCell>
                        )}
                    </TableRow>
                    ))}
                </TableBody>
            </Table>
             {records.length === 0 && (
                <div className="text-center p-8 text-muted-foreground">
                    Tiada rekod ditemui.
                </div>
            )}
        </div>
    )
}

    