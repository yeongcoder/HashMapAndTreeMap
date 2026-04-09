import { MapEntry } from "./MapEntry.ts";

export class HashEntry<Key, Value> extends MapEntry<Key, Value> {
  hash: number;
  bucketPrev: HashEntry<Key, Value> | null;
  bucketNext: HashEntry<Key, Value> | null | undefined;
  orderPrev: HashEntry<Key, Value> | null;
  orderNext: HashEntry<Key, Value> | null;

  constructor(key: Key, value: Value, hash: number) {
    super(key, value);
    this.hash = hash;
    this.bucketPrev = null;
    this.bucketNext = null;
    this.orderPrev = null;
    this.orderNext = null;
  }
}