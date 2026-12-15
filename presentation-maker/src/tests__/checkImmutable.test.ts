import { expect } from 'vitest';

function checkImmutable<T, R>(input: T, operation: (value: T) => R): R {
    const before = structuredClone(input);
    const result = operation(input);
    expect(input).toStrictEqual(before);
    expect(result).not.toBe(input);
    return result;
}

export { checkImmutable };
