import { MapContainer } from "./MapContainer.ts";
import { HashKeyAdapter } from "./Adapters/HashKeyAdapter.ts";
import { HashEntry } from "./Entries/HashEntry.ts";
import { HashMapIterator } from "./Iterators/HashMapIterator.ts";

export class HashMap<Key, Value> extends MapContainer<Key, Value, HashKeyAdapter<Key>> {
  protected _buckets: Array<HashEntry<Key, Value> | null | undefined>;
  protected _bucketCount: number;
  protected _loadFactor: number;
  protected _head: HashEntry<Key, Value> | null;
  protected _tail: HashEntry<Key, Value> | null;

  constructor(
    adapter: HashKeyAdapter<Key>,
    bucketCount = 16,
    loadFactor = 0.75,
  ) {
    super(adapter);

    if (bucketCount <= 0) {
      throw new Error("bucketCount must be > 0");
    }
    if (loadFactor <= 0) {
      throw new Error("loadFactor must be > 0");
    }

    this._bucketCount = Math.max(4, HashMap._nextPowerOfTwo(bucketCount));
    this._loadFactor = loadFactor;
    this._buckets = new Array(this._bucketCount).fill(null);
    this._head = null;
    this._tail = null;
  }

  static _nextPowerOfTwo(n: number): number {
    let x = 1;
    while (x < n) x <<= 1;
    return x;
  }

  _tailRef(): HashEntry<Key, Value> | null {
    return this._tail;
  }

  _headRef(): HashEntry<Key, Value> | null {
    return this._head;
  }

  private _normalizeHash(hash: number): number {
    const h = hash | 0;
    return h & 0x7fffffff;
  }

  private _bucketIndexByHash(hash: number): number {
    return this._normalizeHash(hash) & (this._bucketCount - 1);
  }

  private _findEntry(key: Key): HashEntry<Key, Value> | null {
    const hash = this._adapter.hashCode(key);
    const index = this._bucketIndexByHash(hash);
    let node = this._buckets[index];

    while (node) {
      if (node.hash === hash && this._adapter.equals(node.key, key)) {
        return node;
      }
      node = node.bucketNext;
    }
    return null;
  }

  private _linkBucket(entry: HashEntry<Key, Value>): void {
    const index = this._bucketIndexByHash(entry.hash);
    const head = this._buckets[index];
    entry.bucketPrev = null;
    entry.bucketNext = head;
    if (head) head.bucketPrev = entry;
    this._buckets[index] = entry;
  }

  private _unlinkBucket(entry: HashEntry<Key, Value>): void {
    const index = this._bucketIndexByHash(entry.hash);

    if (entry.bucketPrev) {
      entry.bucketPrev.bucketNext = entry.bucketNext;
    } else {
      this._buckets[index] = entry.bucketNext;
    }

    if (entry.bucketNext) {
      entry.bucketNext.bucketPrev = entry.bucketPrev;
    }

    entry.bucketPrev = null;
    entry.bucketNext = null;
  }

  private _linkOrder(entry: HashEntry<Key, Value>): void {
    entry.orderPrev = this._tail;
    entry.orderNext = null;

    if (this._tail) {
      this._tail.orderNext = entry;
    } else {
      this._head = entry;
    }

    this._tail = entry;
  }

  private _unlinkOrder(entry: HashEntry<Key, Value>): void {
    if (entry.orderPrev) {
      entry.orderPrev.orderNext = entry.orderNext;
    } else {
      this._head = entry.orderNext;
    }

    if (entry.orderNext) {
      entry.orderNext.orderPrev = entry.orderPrev;
    } else {
      this._tail = entry.orderPrev;
    }

    entry.orderPrev = null;
    entry.orderNext = null;
  }

  private _ensureCapacity(): void {
    if (this._size + 1 <= Math.floor(this._bucketCount * this._loadFactor)) {
      return;
    }
    this.rehash(this._bucketCount * 2);
  }

  clear(): void {
    this._buckets = new Array(this._bucketCount).fill(null);
    this._head = null;
    this._tail = null;
    this._size = 0;
  }

  has(key: Key): boolean {
    return this._findEntry(key) !== null;
  }

  get(key: Key): Value | undefined {
    return this._findEntry(key)?.value;
  }

  getEntry(key: Key): HashEntry<Key, Value> | null {
    return this._findEntry(key);
  }

  set(key: Key, value: Value): this {
    const existing = this._findEntry(key);
    if (existing) {
      existing.value = value;
      return this;
    }

    this._ensureCapacity();

    const hash = this._adapter.hashCode(key);
    const entry = new HashEntry(key, value, hash);
    this._linkBucket(entry);
    this._linkOrder(entry);
    this._size += 1;
    return this;
  }

  delete(key: Key): boolean {
    const entry = this._findEntry(key);
    if (!entry) return false;

    this._unlinkBucket(entry);
    this._unlinkOrder(entry);
    this._size -= 1;
    return true;
  }

  rehash(nextBucketCount: number): void {
    const bucketCount = Math.max(4, HashMap._nextPowerOfTwo(nextBucketCount));
    const oldHead = this._head;

    this._bucketCount = bucketCount;
    this._buckets = new Array(this._bucketCount).fill(null);

    let node = oldHead;
    while (node) {
      node.bucketPrev = null;
      node.bucketNext = null;
      this._linkBucket(node);
      node = node.orderNext;
    }
  }

  begin(): HashMapIterator<Key, Value> {
    return new HashMapIterator(this, this._head);
  }

  end(): HashMapIterator<Key, Value> {
    return new HashMapIterator(this, null);
  }

  rbegin(): HashMapIterator<Key, Value> {
    return new HashMapIterator(this, this._tail);
  }

  rend(): HashMapIterator<Key, Value> {
    return new HashMapIterator(this, null);
  }

  *entries(): IterableIterator<[Key, Value]> {
    let node = this._head;
    while (node) {
      yield [node.key, node.value];
      node = node.orderNext;
    }
  }

  *keys(): IterableIterator<Key> {
    for (const [key] of this.entries()) {
      yield key;
    }
  }

  *values(): IterableIterator<Value> {
    for (const [, value] of this.entries()) {
      yield value;
    }
  }
}