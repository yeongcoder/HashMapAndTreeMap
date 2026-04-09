import { MapContainer } from "./src/classes/MapContainer";
import { OrderedKeyAdapter } from "./Adapters/OrderedKeyAdapter";
import { TreeEntry } from "./Entries/TreeEntry";
import { TreeMapIterator } from "./Iterators/TreeMapIterator";

export class TreeMap<Key, Value> extends MapContainer<Key, Value, OrderedKeyAdapter<Key>> {
  protected _root: TreeEntry<Key, Value> | null;
  protected _head: TreeEntry<Key, Value> | null;
  protected _tail: TreeEntry<Key, Value> | null;

  constructor(adapter: OrderedKeyAdapter<Key>) {
    super(adapter);
    this._root = null;
    this._head = null;
    this._tail = null;
  }

  _tailRef(): TreeEntry<Key, Value> | null {
    return this._tail;
  }

  _headRef(): TreeEntry<Key, Value> | null {
    return this._head;
  }

  private _colorOf(node: TreeEntry<Key, Value> | null): "RED" | "BLACK" {
    return node ? node.color : "BLACK";
  }

  private _setColor(node: TreeEntry<Key, Value> | null, color: "RED" | "BLACK"): void {
    if (node) node.color = color;
  }

  private _minimum(node: TreeEntry<Key, Value> | null): TreeEntry<Key, Value> | null {
    let cur = node;
    while (cur?.left) cur = cur.left;
    return cur;
  }

  private _maximum(node: TreeEntry<Key, Value> | null): TreeEntry<Key, Value> | null {
    let cur = node;
    while (cur?.right) cur = cur.right;
    return cur;
  }

  private _findNode(key: Key): TreeEntry<Key, Value> | null {
    let cur = this._root;
    while (cur) {
      const cmp = this._adapter.compare(key, cur.key);
      if (cmp === 0) return cur;
      cur = cmp < 0 ? cur.left : cur.right;
    }
    return null;
  }

  private _rotateLeft(x: TreeEntry<Key, Value>): void {
    const y = x.right;
    if (!y) return;

    x.right = y.left;
    if (y.left) y.left.parent = x;

    y.parent = x.parent;
    if (!x.parent) {
      this._root = y;
    } else if (x === x.parent.left) {
      x.parent.left = y;
    } else {
      x.parent.right = y;
    }

    y.left = x;
    x.parent = y;
  }

  private _rotateRight(x: TreeEntry<Key, Value>): void {
    const y = x.left;
    if (!y) return;

    x.left = y.right;
    if (y.right) y.right.parent = x;

    y.parent = x.parent;
    if (!x.parent) {
      this._root = y;
    } else if (x === x.parent.right) {
      x.parent.right = y;
    } else {
      x.parent.left = y;
    }

    y.right = x;
    x.parent = y;
  }

  private _insertFixup(z: TreeEntry<Key, Value>): void {
    let node = z;

    while (node.parent && node.parent.color === "RED") {
      const parent = node.parent;
      const grand = parent.parent;
      if (!grand) break;

      if (parent === grand.left) {
        const uncle = grand.right;
        if (this._colorOf(uncle) === "RED") {
          this._setColor(parent, "BLACK");
          this._setColor(uncle, "BLACK");
          this._setColor(grand, "RED");
          node = grand;
        } else {
          if (node === parent.right) {
            node = parent;
            this._rotateLeft(node);
          }
          this._setColor(node.parent, "BLACK");
          this._setColor(grand, "RED");
          this._rotateRight(grand);
        }
      } else {
        const uncle = grand.left;
        if (this._colorOf(uncle) === "RED") {
          this._setColor(parent, "BLACK");
          this._setColor(uncle, "BLACK");
          this._setColor(grand, "RED");
          node = grand;
        } else {
          if (node === parent.left) {
            node = parent;
            this._rotateRight(node);
          }
          this._setColor(node.parent, "BLACK");
          this._setColor(grand, "RED");
          this._rotateLeft(grand);
        }
      }
    }

    if (this._root) this._root.color = "BLACK";
  }

  private _transplant(u: TreeEntry<Key, Value>, v: TreeEntry<Key, Value> | null): void {
    if (!u.parent) {
      this._root = v;
    } else if (u === u.parent.left) {
      u.parent.left = v;
    } else {
      u.parent.right = v;
    }

    if (v) {
      v.parent = u.parent;
    }
  }

  private _deleteFixup(x: TreeEntry<Key, Value> | null, parent: TreeEntry<Key, Value> | null): void {
    let node = x;
    let nodeParent = parent;

    while (node !== this._root && this._colorOf(node) === "BLACK") {
      if (node === nodeParent?.left) {
        let w = nodeParent.right;

        if (this._colorOf(w) === "RED") {
          this._setColor(w, "BLACK");
          this._setColor(nodeParent, "RED");
          this._rotateLeft(nodeParent);
          w = nodeParent.right;
        }

        if (this._colorOf(w?.left ?? null) === "BLACK" && this._colorOf(w?.right ?? null) === "BLACK") {
          this._setColor(w, "RED");
          node = nodeParent;
          nodeParent = nodeParent?.parent ?? null;
        } else {
          if (this._colorOf(w?.right ?? null) === "BLACK") {
            this._setColor(w?.left ?? null, "BLACK");
            this._setColor(w, "RED");
            if (w) this._rotateRight(w);
            w = nodeParent.right;
          }

          this._setColor(w, this._colorOf(nodeParent));
          this._setColor(nodeParent, "BLACK");
          this._setColor(w?.right ?? null, "BLACK");
          if (nodeParent) this._rotateLeft(nodeParent);
          node = this._root;
          nodeParent = null;
        }
      } else {
        let w = nodeParent?.left ?? null;

        if (this._colorOf(w) === "RED") {
          this._setColor(w, "BLACK");
          this._setColor(nodeParent, "RED");
          if (nodeParent) this._rotateRight(nodeParent);
          w = nodeParent?.left ?? null;
        }

        if (this._colorOf(w?.right ?? null) === "BLACK" && this._colorOf(w?.left ?? null) === "BLACK") {
          this._setColor(w, "RED");
          node = nodeParent;
          nodeParent = nodeParent?.parent ?? null;
        } else {
          if (this._colorOf(w?.left ?? null) === "BLACK") {
            this._setColor(w?.right ?? null, "BLACK");
            this._setColor(w, "RED");
            if (w) this._rotateLeft(w);
            w = nodeParent?.left ?? null;
          }

          this._setColor(w, this._colorOf(nodeParent));
          this._setColor(nodeParent, "BLACK");
          this._setColor(w?.left ?? null, "BLACK");
          if (nodeParent) this._rotateRight(nodeParent);
          node = this._root;
          nodeParent = null;
        }
      }
    }

    if (node) node.color = "BLACK";
  }

  clear(): void {
    this._root = null;
    this._head = null;
    this._tail = null;
    this._size = 0;
  }

  has(key: Key): boolean {
    return this._findNode(key) !== null;
  }

  get(key: Key): Value | undefined {
    return this._findNode(key)?.value;
  }

  getEntry(key: Key): TreeEntry<Key, Value> | null {
    return this._findNode(key);
  }

  set(key: Key, value: Value): this {
    if (!this._root) {
      const root = new TreeEntry(key, value, "BLACK");
      this._root = root;
      this._head = root;
      this._tail = root;
      this._size = 1;
      return this;
    }

    let parent: TreeEntry<Key, Value> | null = null;
    let cur: TreeEntry<Key, Value> | null = this._root;
    let cmp = 0;
    let pred: TreeEntry<Key, Value> | null = null;
    let succ: TreeEntry<Key, Value> | null = null;

    while (cur) {
      parent = cur;
      cmp = this._adapter.compare(key, cur.key);
      if (cmp === 0) {
        cur.value = value;
        return this;
      }
      if (cmp < 0) {
        succ = cur;
        cur = cur.left;
      } else {
        pred = cur;
        cur = cur.right;
      }
    }

    const node = new TreeEntry(key, value, "RED");
    node.parent = parent;

    if (cmp < 0) {
      if (parent) parent.left = node;
    } else {
      if (parent) parent.right = node;
    }

    node.prev = pred;
    node.next = succ;

    if (pred) pred.next = node;
    else this._head = node;

    if (succ) succ.prev = node;
    else this._tail = node;

    this._insertFixup(node);
    this._size += 1;
    return this;
  }

  delete(key: Key): boolean {
    const z = this._findNode(key);
    if (!z) return false;

    if (z.prev) z.prev.next = z.next;
    else this._head = z.next;

    if (z.next) z.next.prev = z.prev;
    else this._tail = z.prev;

    let y = z;
    let yOriginalColor = y.color;
    let x: TreeEntry<Key, Value> | null = null;
    let xParent: TreeEntry<Key, Value> | null = null;

    if (!z.left) {
      x = z.right;
      xParent = z.parent;
      this._transplant(z, z.right);
    } else if (!z.right) {
      x = z.left;
      xParent = z.parent;
      this._transplant(z, z.left);
    } else {
      y = this._minimum(z.right)!;
      yOriginalColor = y.color;
      x = y.right;

      if (y.parent === z) {
        xParent = y;
        if (x) x.parent = y;
      } else {
        xParent = y.parent;
        this._transplant(y, y.right);
        y.right = z.right;
        if (y.right) y.right.parent = y;
      }

      this._transplant(z, y);
      y.left = z.left;
      if (y.left) y.left.parent = y;
      y.color = z.color;
    }

    this._size -= 1;

    if (yOriginalColor === "BLACK") {
      this._deleteFixup(x, xParent);
    }

    if (this._root) this._root.color = "BLACK";
    return true;
  }

  begin(): TreeMapIterator<Key, Value> {
    return new TreeMapIterator(this, this._head);
  }

  end(): TreeMapIterator<Key, Value> {
    return new TreeMapIterator(this, null);
  }

  rbegin(): TreeMapIterator<Key, Value> {
    return new TreeMapIterator(this, this._tail);
  }

  rend(): TreeMapIterator<Key, Value> {
    return new TreeMapIterator(this, null);
  }

  lowerBound(key: Key): TreeMapIterator<Key, Value> {
    let cur = this._root;
    let candidate: TreeEntry<Key, Value> | null = null;

    while (cur) {
      const cmp = this._adapter.compare(cur.key, key);
      if (cmp < 0) {
        cur = cur.right;
      } else {
        candidate = cur;
        cur = cur.left;
      }
    }

    return new TreeMapIterator(this, candidate);
  }

  upperBound(key: Key): TreeMapIterator<Key, Value> {
    let cur = this._root;
    let candidate: TreeEntry<Key, Value> | null = null;

    while (cur) {
      const cmp = this._adapter.compare(cur.key, key);
      if (cmp <= 0) {
        cur = cur.right;
      } else {
        candidate = cur;
        cur = cur.left;
      }
    }

    return new TreeMapIterator(this, candidate);
  }

  firstEntry(): TreeEntry<Key, Value> | null {
    return this._head;
  }

  lastEntry(): TreeEntry<Key, Value> | null {
    return this._tail;
  }

  *entries(): IterableIterator<[Key, Value]> {
    let node = this._head;
    while (node) {
      yield [node.key, node.value];
      node = node.next;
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