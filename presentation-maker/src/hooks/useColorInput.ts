import { useLayoutEffect, useRef, type RefObject } from 'react';

export function useColorInput(
    color: string,
    onCommit: (color: string) => void,
    inputRef?: RefObject<HTMLInputElement | null>,
) {
    const localRef = useRef<HTMLInputElement>(null);
    const ref = inputRef ?? localRef;

    useLayoutEffect(() => {
        if (ref.current) ref.current.value = color;
    }, [ref, color]);

    useLayoutEffect(() => {
        const input = ref.current;
        if (!input) return;

        const commitColor = () => {
            if (input.value !== color.toLowerCase()) onCommit(input.value);
        };

        input.addEventListener('change', commitColor);
        return () => input.removeEventListener('change', commitColor);
    }, [ref, color, onCommit]);

    return ref;
}
