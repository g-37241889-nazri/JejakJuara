
'use client';

import { useState, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import type { Event } from '@/lib/types';
import { eventCategories, eventTypes } from '@/lib/types';
import { PlusCircle, Edit, Trash2, LogIn, LogOut } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { AppContext } from '@/context/AppContext';

const eventSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, { message: 'Nama acara mesti sekurang-kurangnya 3 aksara.' }),
  category: z.enum(eventCategories, { required_error: 'Sila pilih kategori.' }),
  type: z.enum(eventTypes, { required_error: 'Sila pilih jenis acara.' }),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'Format masa mesti HH:MM (e.g., 08:30).' }),
});

type EventFormValues = z.infer<typeof eventSchema>;

const adminPassword = "admin123"; // Simple hardcoded password

export default function ManageEventsPage() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const { events, setEvents } = useContext(AppContext);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const { toast } = useToast();

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      name: '',
      category: undefined,
      type: undefined,
      time: '',
    },
  });

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === adminPassword) {
      setIsAdmin(true);
      setPassword('');
      toast({
        title: "Login Berjaya",
        description: "Anda kini boleh menguruskan acara.",
      });
    } else {
      toast({
        variant: 'destructive',
        title: "Login Gagal",
        description: "Kata laluan salah. Sila cuba lagi.",
      });
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    toast({
      title: "Log Keluar Berjaya",
    });
  };

  const handleDialogOpen = (event: Event | null) => {
    setEditingEvent(event);
    if (event) {
      form.reset({
        id: event.id,
        name: event.name,
        category: event.category,
        type: event.type,
        time: event.time,
      });
    } else {
      form.reset({
        id: `ev${Date.now()}`,
        name: '',
        category: undefined,
        type: undefined,
        time: '',
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (data: EventFormValues) => {
    if (editingEvent) {
      // Update event
      setEvents(prev => prev.map(e => (e.id === editingEvent.id ? { ...e, ...data } : e)));
      toast({
        title: 'Acara Dikemaskini',
        description: `Acara "${data.name}" telah berjaya dikemaskini.`,
      });
    } else {
      // Add new event
      const newEvent: Event = {
        id: data.id || `ev${Date.now()}`,
        ...data,
      } as Event;
      setEvents(prev => [...prev, newEvent]);
      toast({
        title: 'Acara Ditambah',
        description: `Acara "${data.name}" telah berjaya ditambah.`,
      });
    }
    setIsDialogOpen(false);
    setEditingEvent(null);
  };

  const handleDelete = (eventId: string) => {
    const eventName = events.find(e => e.id === eventId)?.name || 'Acara';
    setEvents(prev => prev.filter(event => event.id !== eventId));
    toast({
      title: 'Acara Dipadam',
      description: `Acara "${eventName}" telah berjaya dipadam.`,
    });
  };

  if (!isAdmin) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Akses Admin Diperlukan</CardTitle>
          <CardDescription>Sila masukkan kata laluan admin untuk mengurus acara.</CardDescription>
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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Urus Acara</CardTitle>
          <CardDescription>Tambah, edit, atau padam acara sukan.</CardDescription>
        </div>
        <div className="flex items-center gap-4">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleDialogOpen(null)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Tambah Acara
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{editingEvent ? 'Edit Acara' : 'Tambah Acara Baru'}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nama Acara</FormLabel>
                        <FormControl>
                          <Input placeholder="cth: 100m Lari Pecut" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Jenis Acara</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih jenis" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {eventTypes.map(type => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Kategori</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih kategori" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {eventCategories.map(cat => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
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
                        <FormLabel>Masa</FormLabel>
                        <FormControl>
                          <Input placeholder="HH:MM (cth: 09:30)" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" variant="outline">Batal</Button>
                    </DialogClose>
                    <Button type="submit">{editingEvent ? 'Simpan Perubahan' : 'Tambah Acara'}</Button>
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
        <div className="border rounded-md">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Nama Acara</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Masa</TableHead>
                <TableHead className="text-right">Tindakan</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {events.map(event => (
                <TableRow key={event.id}>
                    <TableCell className="font-medium">{event.name}</TableCell>
                    <TableCell>{event.type}</TableCell>
                    <TableCell>{event.category}</TableCell>
                    <TableCell>{event.time}</TableCell>
                    <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="mr-2" onClick={() => handleDialogOpen(event)}>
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
                            <AlertDialogDescription>
                            Tindakan ini akan memadam acara "{event.name}" secara kekal.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(event.id)} className="bg-destructive hover:bg-destructive/90">
                            Padam
                            </AlertDialogAction>
                        </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </div>
        {events.length === 0 && (
            <div className="text-center p-8 text-muted-foreground">
                Tiada acara ditemui. Sila tambah acara baharu.
            </div>
        )}
      </CardContent>
    </Card>
  );
}
