import { cn } from "@/lib/utils";

interface AppFooterProps {
  className?: string;
}

export default function AppFooter({ className }: AppFooterProps) {
  return (
    <footer className={cn("border-t py-4 text-center text-sm text-muted-foreground", className)}>
      <p>Hakcipta@Mohd Nazri bin Kamarudin</p>
    </footer>
  );
}
