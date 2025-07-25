import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/header';
import AppFooter from '@/components/layout/footer';
import { AppProvider } from '@/context/AppContext';

export const metadata: Metadata = {
  title: 'Jejak Juara',
  description: 'Aplikasi Pengurusan Acara Sukan',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn('font-body antialiased')}>
        <AppProvider>
          <SidebarProvider>
            <Sidebar className="no-print">
              <AppSidebar />
            </Sidebar>
            <SidebarInset>
              <AppHeader className="no-print" />
              <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
              <AppFooter className="no-print" />
            </SidebarInset>
          </SidebarProvider>
        </AppProvider>
        <Toaster />
      </body>
    </html>
  );
}
