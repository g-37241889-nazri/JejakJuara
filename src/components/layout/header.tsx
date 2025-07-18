import { SidebarTrigger } from "@/components/ui/sidebar"
import DateTime from "@/components/date-time"
import { cn } from "@/lib/utils";

interface AppHeaderProps {
    className?: string;
}

export default function AppHeader({ className }: AppHeaderProps) {
  return (
    <header className={cn("sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6", className)}>
      <SidebarTrigger className="sm:hidden" />
      <div className="flex-1">
      </div>
      <DateTime />
    </header>
  )
}
