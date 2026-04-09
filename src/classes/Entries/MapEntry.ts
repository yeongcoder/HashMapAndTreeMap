

export abstract class MapEntry<Key, Value> {
  key: Key;
  value: Value;

  protected constructor(key: Key, value: Value) {
    this.key = key;
    this.value = value;
  }
}