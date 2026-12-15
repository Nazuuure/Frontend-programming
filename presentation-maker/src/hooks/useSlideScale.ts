import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../constants.js';
import { useEffect, useRef, useState } from 'react';

export function useSlideScale() {
    const workspace = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    useEffect(() => {
        if (!workspace.current) return;
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setScale(Math.min(1, width / SLIDE_WIDTH, height / SLIDE_HEIGHT));
        });
        observer.observe(workspace.current);
        return () => observer.disconnect();
    }, []);

    return { workspace, scale };
}
