import { MapEntry } from "./MapEntry.ts";

export class TreeEntry<Key, Value> extends MapEntry<Key, Value> {
  parent: TreeEntry<Key, Value> | null;
  left: TreeEntry<Key, Value> | null;
  right: TreeEntry<Key, Value> | null;
  prev: TreeEntry<Key, Value> | null;
  next: TreeEntry<Key, Value> | null;
  color: "RED" | "BLACK";

  constructor(key: Key, value: Value, color: "RED" | "BLACK" = "RED") {
    super(key, value);
    this.parent = null;
    this.left = null;
    this.right = null;
    this.prev = null;
    this.next = null;
    this.color = color;
  }
}
