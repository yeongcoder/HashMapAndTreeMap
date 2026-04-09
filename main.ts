import { OrderedKeyAdapter } from "./src/classes/Adapters/OrderedKeyAdapter.ts";
import { HashKeyAdapter } from "./src/classes/Adapters/HashKeyAdapter.ts"
import { HashMap } from "./src/classes/HashMap.ts";
import { TreeMap } from "./src/classes/TreeMap.ts";


export function createDefaultHashAdapter<Key>(): HashKeyAdapter<Key> {
  return new HashKeyAdapter<Key>(
    (key) => {
      if (typeof key === "number") return key | 0;
      if (typeof key === "boolean") return key ? 1 : 0;
      if (typeof key === "bigint") return Number(key % BigInt(2147483647));
      if (typeof key === "string") {
        let hash = 0;
        for (let i = 0; i < key.length; i += 1) {
          hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
        }
        return hash;
      }
      return defaultObjectHash(key as object);
    },
    (a, b) => Object.is(a, b),
  );
}

const __objectHashStore = new WeakMap<object, number>();
let __objectHashSeq = 1;

function defaultObjectHash(obj: object): number {
  let existing = __objectHashStore.get(obj);
  if (existing !== undefined) return existing;
  existing = __objectHashSeq++;
  __objectHashStore.set(obj, existing);
  return existing;
}

export function createNumberComparator(): OrderedKeyAdapter<number> {
  return new OrderedKeyAdapter<number>((a, b) => a - b);
}

export function createStringComparator(): OrderedKeyAdapter<string> {
  return new OrderedKeyAdapter<string>((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

//사용 예시
const hm = new HashMap(createDefaultHashAdapter<object | string>());
const obj = { id: 1 };
hm.set(obj, "object-key");
hm.set("name", "yj");
console.log(hm.get(obj)); // "object-key"
console.log(hm.get("name")); // "yj"

const tm = new TreeMap<number, string>(createNumberComparator());
tm.set(30, "c").set(10, "a").set(20, "b");
const it = tm.lowerBound(15);
if (!it.done) console.log(it.key, it.value);
