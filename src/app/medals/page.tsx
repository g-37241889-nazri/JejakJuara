
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { medalTally } from "@/lib/data";
import type { MedalTally } from "@/lib/types";
import { Award } from "lucide-react";
import { cn } from "@/lib/utils";

const houseColors: { [key: string]: string } = {
  Murphy: "bg-yellow-500",
  Heyden: "bg-red-500",
  Weber: "bg-blue-500",
  Maccarty: "bg-green-500",
};

export default function MedalsPage() {
  const sortedTally = [...medalTally].sort((a, b) => {
    if (a.gold !== b.gold) return b.gold - a.gold;
    if (a.silver !== b.silver) return b.silver - a.silver;
    if (a.bronze !== b.bronze) return b.bronze - a.bronze;
    return 0;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pungutan Pingat Rumah Sukan</CardTitle>
        <CardDescription>Kedudukan rumah sukan berdasarkan pungutan pingat.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ked.</TableHead>
              <TableHead>Rumah Sukan</TableHead>
              <TableHead className="text-center">
                <div className="flex items-center justify-center gap-1">
                    <Award className="h-4 w-4 text-yellow-500" /> Emas
                </div>
              </TableHead>
              <TableHead className="text-center">
                <div className="flex items-center justify-center gap-1">
                    <Award className="h-4 w-4 text-slate-400" /> Perak
                </div>
              </TableHead>
              <TableHead className="text-center">
                <div className="flex items-center justify-center gap-1">
                    <Award className="h-4 w-4 text-amber-700" /> Gangsa
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTally.map((tally: MedalTally, index: number) => (
              <TableRow key={tally.house} className="font-medium">
                <TableCell className="text-lg">{index + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className={cn("h-4 w-4 rounded-full", houseColors[tally.house])} />
                    {tally.house}
                  </div>
                </TableCell>
                <TableCell className="text-center text-lg">{tally.gold}</TableCell>
                <TableCell className="text-center text-lg">{tally.silver}</TableCell>
                <TableCell className="text-center text-lg">{tally.bronze}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
