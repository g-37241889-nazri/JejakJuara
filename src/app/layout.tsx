
'use client';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/header';
import AppFooter from '@/components/layout/footer';
import { AppProvider, AppContext } from '@/context/AppContext';
import React, { useContext } from 'react';
import { Loader2 } from 'lucide-react';

const AppLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const { loading } = useContext(AppContext);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Jejak Juara</title>
        <meta name="description" content="Aplikasi Pengurusan Acara Sukan" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn('font-body antialiased')}>
          <SidebarProvider>
            <Sidebar className="no-print">
              <AppSidebar />
            </Sidebar>
            <SidebarInset>
              <AppHeader className="no-print" />
              <main className="flex-1 p-4 sm:p-6 lg:p-8">
                {loading ? (
                    <div className="flex h-[80vh] w-full items-center justify-center">
                        <Loader2 className="h-16 w-16 animate-spin text-primary" />
                    </div>
                ) : (
                    children
                )}
              </main>
              <AppFooter className="no-print" />
            </SidebarInset>
          </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AppProvider>
      <AppLayout>{children}</AppLayout>
    </AppProvider>
  )
}
