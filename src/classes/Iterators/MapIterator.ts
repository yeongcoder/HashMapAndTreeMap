import { KeyAdapter } from "../Adapters/KeyAdapter.ts";
import { MapContainer } from "../MapContainer.ts";
import { MapEntry } from "../Entries/MapEntry.ts";

export abstract class MapIterator<Key, Value, Adapter extends KeyAdapter<Key>> {
  protected _owner: MapContainer<Key, Value, Adapter>;
  protected _entry: MapEntry<Key, Value> | null;

  protected constructor(owner: MapContainer<Key, Value, Adapter>, entry: MapEntry<Key, Value> | null) {
    this._owner = owner;
    this._entry = entry;
  }

  abstract next(): MapIterator<Key, Value, Adapter>;
  abstract prev(): MapIterator<Key, Value, Adapter>;
  abstract clone(): MapIterator<Key, Value, Adapter>;

  get done(): boolean {
    return this._entry === null;
  }

  get entry(): MapEntry<Key, Value> {
    if (!this._entry) {
      throw new Error("Iterator is at end()");
    }
    return this._entry;
  }

  get key(): Key {
    return this.entry.key;
  }

  get value(): Value {
    return this.entry.value;
  }

  set value(nextValue: Value) {
    this.entry.value = nextValue;
  }

  equals(other: MapIterator<Key, Value, Adapter>): boolean {
    return this._owner === other._owner && this._entry === other._entry;
  }
}