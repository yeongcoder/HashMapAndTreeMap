import { MapIterator } from "./MapIterator.ts";
import { OrderedKeyAdapter } from "../Adapters/OrderedKeyAdapter.ts";
import { TreeEntry } from "../Entries/TreeEntry.ts";
import { TreeMap } from "../TreeMap.ts";

export class TreeMapIterator<Key, Value> extends MapIterator<Key, Value, OrderedKeyAdapter<Key>> {
  protected _entry: TreeEntry<Key, Value> | null;

  constructor(owner: TreeMap<Key, Value>, entry: TreeEntry<Key, Value> | null) {
    super(owner, entry);
    this._entry = entry;
  }

  next(): TreeMapIterator<Key, Value> {
    if (this._entry) {
      this._entry = this._entry.next;
    }
    return this;
  }

  prev(): TreeMapIterator<Key, Value> {
    const owner = this._owner as TreeMap<Key, Value>;
    if (this._entry) {
      this._entry = this._entry.prev;
    } else {
      this._entry = owner._tailRef();
    }
    return this;
  }

  clone(): TreeMapIterator<Key, Value> {
    return new TreeMapIterator(this._owner as TreeMap<Key, Value>, this._entry);
  }
}
