// src/lib/ref.ts
import { customAlphabet } from "nanoid";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I
const nano6 = customAlphabet(ALPHABET, 6);
const nano8 = customAlphabet(ALPHABET, 8);

/** e.g. CMD-9X2DT4 (6 chars) or CMD-9X2DT4KQ (8 chars) */
export function makeRef(prefix: string, len: 6 | 8 = 6) {
  const id = (len === 6 ? nano6() : nano8()).toUpperCase();
  return `${prefix}-${id}`;
}
