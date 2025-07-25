
'use client';

import { useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Footprints, Clock } from "lucide-react";
import { AppContext } from '@/context/AppContext';

export default function SchedulePage() {
  const { events } = useContext(AppContext);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Jadual Acara</CardTitle>
        <CardDescription>Berikut adalah jadual penuh untuk semua acara sukan.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Acara</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead className="text-right">Masa</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((event) => (
              <TableRow key={event.id}>
                <TableCell className="font-medium flex items-center gap-2">
                  <Footprints className="h-5 w-5 text-primary" />
                  {event.name}
                </TableCell>
                <TableCell>{event.category}</TableCell>
                <TableCell className="text-right flex items-center justify-end gap-2">
                   <Clock className="h-4 w-4 text-muted-foreground" />
                   {event.time}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
