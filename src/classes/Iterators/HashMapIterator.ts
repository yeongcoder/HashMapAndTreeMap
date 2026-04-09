import { MapIterator } from "./MapIterator.ts";
import { HashMap } from "../HashMap.ts";
import { HashEntry } from "../Entries/HashEntry.ts";
import { HashKeyAdapter } from "../Adapters/HashKeyAdapter.ts";

export class HashMapIterator<Key, Value> extends MapIterator<Key, Value, HashKeyAdapter<Key>> {
  protected _entry: HashEntry<Key, Value> | null;

  constructor(owner: HashMap<Key, Value>, entry: HashEntry<Key, Value> | null) {
    super(owner, entry);
    this._entry = entry;
  }

  next(): HashMapIterator<Key, Value> {
    if (this._entry) {
      this._entry = this._entry.orderNext;
    }
    return this;
  }

  prev(): HashMapIterator<Key, Value> {
    const owner = this._owner as HashMap<Key, Value>;
    if (this._entry) {
      this._entry = this._entry.orderPrev;
    } else {
      this._entry = owner._tailRef();
    }
    return this;
  }

  clone(): HashMapIterator<Key, Value> {
    return new HashMapIterator(this._owner as HashMap<Key, Value>, this._entry);
  }
}