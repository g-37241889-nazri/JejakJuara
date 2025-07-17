'use client';

import { useState, useEffect } from 'react';

export default function DateTime() {
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  useEffect(() => {
    setCurrentDate(new Date());
    const timerId = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  if (!currentDate) {
    return (
      <div className="text-right text-sm text-muted-foreground">
        <div className="h-4 w-48 bg-muted rounded-md animate-pulse mb-1"></div>
        <div className="h-4 w-32 bg-muted rounded-md animate-pulse ml-auto"></div>
      </div>
    );
  }

  const formattedDate = new Intl.DateTimeFormat('ms-MY', {
    dateStyle: 'full',
  }).format(currentDate);

  const formattedTime = new Intl.DateTimeFormat('ms-MY', {
    timeStyle: 'medium',
  }).format(currentDate);

  return (
    <div className="text-right text-sm text-muted-foreground">
      <p className="font-medium">{formattedDate}</p>
      <p>{formattedTime}</p>
    </div>
  );
}
