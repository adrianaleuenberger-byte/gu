import { describe, expect, it } from 'vitest';
import { toArrayBuffer } from './blobUtils';

describe('toArrayBuffer', () => {
  it('copies only the visible bytes into a standalone ArrayBuffer', () => {
    const source = new Uint8Array([9, 1, 2, 8]).subarray(1, 3);
    const result = toArrayBuffer(source);

    expect(result).toBeInstanceOf(ArrayBuffer);
    expect(Array.from(new Uint8Array(result))).toEqual([1, 2]);
    expect(result).not.toBe(source.buffer);
  });
});
