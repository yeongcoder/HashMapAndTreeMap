import { KeyAdapter } from "./KeyAdapter.ts";

export class HashKeyAdapter<Key> extends KeyAdapter<Key> {
  hashCode: (key: Key) => number;
  equals: (x: Key, y: Key) => boolean;

  constructor(hashCode: (key: Key) => number, equals: (x: Key, y: Key) => boolean) {
    super();
    this.hashCode = hashCode;
    this.equals = equals;
  }
}