import { useEffect, useRef, useState } from 'react';

export function useSlideScale() {
  const workspace = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!workspace.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(1, width / 800, height / 450));
    });
    observer.observe(workspace.current);
    return () => observer.disconnect();
  }, []);

  return { workspace, scale };
}
