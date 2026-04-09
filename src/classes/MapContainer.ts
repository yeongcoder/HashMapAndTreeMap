import { KeyAdapter } from "./Adapters/KeyAdapter.ts";
import { MapIterator } from "./Iterators/MapIterator.ts";

export abstract class MapContainer<Key, Value, Adapter extends KeyAdapter<Key>> implements Iterable<[Key, Value]> {
  protected _size: number;
  protected _adapter: Adapter;

  protected constructor(adapter: Adapter) {
    this._size = 0;
    this._adapter = adapter;
  }

  get size(): number {
    return this._size;
  }

  get empty(): boolean {
    return this._size === 0;
  }

  abstract clear(): void;
  abstract has(key: Key): boolean;
  abstract get(key: Key): Value | undefined;
  abstract set(key: Key, value: Value): this;
  abstract delete(key: Key): boolean;
  abstract begin(): MapIterator<Key, Value, Adapter>;
  abstract end(): MapIterator<Key, Value, Adapter>;
  abstract rbegin(): MapIterator<Key, Value, Adapter>;
  abstract rend(): MapIterator<Key, Value, Adapter>;
  abstract entries(): IterableIterator<[Key, Value]>;
  abstract keys(): IterableIterator<Key>;
  abstract values(): IterableIterator<Value>;

  [Symbol.iterator](): IterableIterator<[Key, Value]> {
    return this.entries();
  }

  forEach(callback: (value: Value, key: Key, container: this) => void): void {
    for (const [key, value] of this) {
      callback(value, key, this);
    }
  }
}