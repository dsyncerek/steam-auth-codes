import { useEffect, useState } from 'react';

export const useNow = (interval: number): number => {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const handle = setInterval(() => {
      setNow(Date.now());
    }, interval);
    return () => {
      clearInterval(handle);
    };
  }, [interval]);

  return now;
};
