import { SidebarTrigger } from "@/components/ui/sidebar"
import DateTime from "@/components/date-time"

export default function AppHeader() {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <SidebarTrigger className="sm:hidden" />
      <div className="flex-1">
      </div>
      <DateTime />
    </header>
  )
}
