import { useState, useEffect } from 'react';

interface ScreenSize {
  cols: number;
  rows: number;
}

export function useScreen(): ScreenSize {
  const [size, setSize] = useState<ScreenSize>({
    cols: process.stdout.columns || 80,
    rows: process.stdout.rows || 24,
  });

  useEffect(() => {
    const handler = () => {
      setSize({
        cols: process.stdout.columns || 80,
        rows: process.stdout.rows || 24,
      });
    };
    process.stdout.on('resize', handler);
    return () => {
      process.stdout.off('resize', handler);
    };
  }, []);

  return size;
}
