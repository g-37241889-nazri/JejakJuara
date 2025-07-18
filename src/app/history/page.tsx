import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pastRecords } from "@/lib/data";
import { History, Trophy, User } from "lucide-react";

export default function HistoryPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Rekod Kejohanan Lepas</CardTitle>
        <CardDescription>Senarai pemegang rekod untuk acara-acara lepas.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tahun</TableHead>
              <TableHead>Acara & Kategori</TableHead>
              <TableHead>Pemegang Rekod</TableHead>
              <TableHead className="text-right">Rekod</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pastRecords.map((record) => (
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
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
