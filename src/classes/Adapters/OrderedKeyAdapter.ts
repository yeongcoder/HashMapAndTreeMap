import { KeyAdapter } from "./KeyAdapter.ts";

export class OrderedKeyAdapter<Key> extends KeyAdapter<Key> {
  compare: (x: Key, y: Key) => number;

  constructor(compare: (x: Key, y: Key) => number) {
    super();
    this.compare = compare;
  }
}