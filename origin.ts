/**
 * 키 처리 전략의 공통 추상 클래스입니다.
 *
 * HashMap과 TreeMap은 key를 처리하는 방식이 다르기 때문에,
 * 해당 로직을 자료구조 본체와 분리하여 전략 패턴 형태로 설계하였습니다.
 */
export abstract class KeyAdapter<Key> {}

/**
 * HashMap에서 사용하는 key 처리 전략입니다.
 *
 * - hashCode: key를 해시값으로 변환합니다.
 * - equals: 두 key가 동일한지 비교합니다.
 *
 * 객체를 key로 사용할 수 있도록 하기 위해 필요한 구성입니다.
 */
export class HashKeyAdapter<Key> extends KeyAdapter<Key> {
  /**
   * key를 정수 해시값으로 변환하는 함수입니다.
   */
  hashCode: (key: Key) => number;

  /**
   * 두 key의 동등성을 판단하는 함수입니다.
   */
  equals: (x: Key, y: Key) => boolean;
}

/**
 * TreeMap에서 사용하는 key 처리 전략입니다.
 *
 * compare 함수를 통해 key의 정렬 순서를 정의합니다.
 *
 * - compare(a, b) < 0  => a가 b보다 앞에 위치합니다.
 * - compare(a, b) = 0  => 동일한 key로 판단합니다.
 * - compare(a, b) > 0  => a가 b보다 뒤에 위치합니다.
 */
export class OrderedKeyAdapter<Key> extends KeyAdapter<Key> {
  /**
   * 두 key의 정렬 순서를 비교하는 함수입니다.
   */
  compare: (x: Key, y: Key) => number;
}

/**
 * HashMap과 TreeMap이 공통으로 사용하는 엔트리의 추상 클래스입니다.
 *
 * key-value 쌍을 표현하는 기본 단위입니다.
 */
export abstract class MapEntry<Key, Value> {
  /**
   * 엔트리의 key입니다.
   */
  key: Key;

  /**
   * 엔트리의 value입니다.
   */
  value: Value;
}

/**
 * HashMap과 TreeMap이 공통으로 사용하는 iterator의 추상 클래스입니다.
 *
 * iterator는 현재 위치의 엔트리를 기준으로 이전/다음으로 이동하는 역할을 합니다.
 */
export abstract class MapIterator<Key, Value, Adapter extends KeyAdapter<Key>> {
  /**
   * iterator가 속한 컨테이너입니다.
   */
  protected _owner: MapContainer<Key, Value, Adapter>;

  /**
   * 현재 iterator가 가리키는 엔트리입니다.
   *
   * null 또는 특수한 end 상태를 통해 경계를 판별할 수 있습니다.
   */
  protected _entry: MapEntry<Key, Value> | null;

}

/**
 * HashMap과 TreeMap의 공통 컨테이너 추상 클래스입니다.
 *
 * 공통적으로 사용하는 size, iterator 관련 개념을 포함합니다.
 */
export abstract class MapContainer<Key, Value,Adapter extends KeyAdapter<Key>>{
  /**
   * 현재 저장된 원소의 개수입니다.
   */
  protected _size: number;

  /**
   * key 처리 전략입니다.
   *
   * HashMap은 HashKeyAdapter,
   * TreeMap은 OrderedKeyAdapter를 사용합니다.
   */
  protected _adapter: Adapter;

  /**
   * begin(), end(), reverse(), [Symbol.iterator]()와 같은
   * iteration 관련 동작은 하위 클래스에서 제공되도록 설계하였습니다.
   *
   * 본 과제는 구현보다 클래스/멤버 변수 설계를 요구하므로,
   * 메서드 자체는 선언하지 않았습니다.
   */
}

/**
 * HashMap에서 사용하는 엔트리 클래스입니다.
 *
 * 평균 O(1) 탐색을 위한 bucket 구조와,
 * 입력 순서를 보장하기 위한 이중 연결 리스트를 동시에 유지합니다.
 */
export class HashEntry<Key, Value> extends MapEntry<Key, Value> {
  /**
   * key에 대한 해시값입니다.
   */
  hash: number;

  /**
   * 동일 bucket 내 이전 엔트리입니다.
   */
  bucketPrev: HashEntry<Key, Value> | null;

  /**
   * 동일 bucket 내 다음 엔트리입니다.
   */
  bucketNext: HashEntry<Key, Value> | null;

  /**
   * 입력 순서 기준 이전 엔트리입니다.
   *
   * 양방향 iteration을 위해 사용됩니다.
   */
  orderPrev: HashEntry<Key, Value> | null;

  /**
   * 입력 순서 기준 다음 엔트리입니다.
   */
  orderNext: HashEntry<Key, Value> | null;
}

/**
 * HashMap 전용 iterator입니다.
 *
 * 입력 순서를 유지하는 order list를 따라 순회하는 구조를 가정합니다.
 */
export class HashMapIterator<Key, Value> extends MapIterator<Key, Value, HashKeyAdapter<Key>> {
  /**
   * 현재 가리키는 HashEntry입니다.
   */
  protected _entry: HashEntry<Key, Value> | null;
}

/**
 * HashMap 설계 클래스입니다.
 *
 * 요구사항:
 * - 객체를 key로 사용할 수 있어야 합니다.
 * - 평균 O(1)의 탐색 성능을 제공해야 합니다.
 * - 입력 순서를 보장해야 합니다.
 * - 양방향 iteration이 가능해야 합니다.
 */
export class HashMap<Key, Value> extends MapContainer<Key, Value, HashKeyAdapter<Key>> {
  /**
   * 해시 버킷 배열입니다.
   *
   * 각 index는 하나의 bucket을 나타내며,
   * 충돌 발생 시 bucket chain으로 연결됩니다.
   */
  protected _buckets: Array<HashEntry<Key, Value> | null>;

  /**
   * bucket의 총 개수입니다.
   */
  protected _bucketCount: number;

  /**
   * load factor입니다.
   *
   * 일정 기준을 초과하면 rehash가 필요합니다.
   */
  protected _loadFactor: number;

  /**
   * 입력 순서 기준 첫 번째 엔트리입니다.
   */
  protected _head: HashEntry<Key, Value> | null;

  /**
   * 입력 순서 기준 마지막 엔트리입니다.
   */
  protected _tail: HashEntry<Key, Value> | null;
}

/**
 * TreeMap에서 사용하는 엔트리 클래스입니다.
 *
 * 정렬된 구조를 유지하기 위해 트리 포인터를 가지며,
 * iterator의 인접 이동을 쉽게 하기 위해 prev/next 연결도 포함합니다.
 */
export class TreeEntry<Key, Value> extends MapEntry<Key, Value> {
  /**
   * 부모 노드입니다.
   */
  parent: TreeEntry<Key, Value> | null;

  /**
   * 왼쪽 자식 노드입니다.
   */
  left: TreeEntry<Key, Value> | null;

  /**
   * 오른쪽 자식 노드입니다.
   */
  right: TreeEntry<Key, Value> | null;

  /**
   * 정렬 순서 기준 이전 노드입니다.
   */
  prev: TreeEntry<Key, Value> | null;

  /**
   * 정렬 순서 기준 다음 노드입니다.
   */
  next: TreeEntry<Key, Value> | null;

  /**
   * Red-Black Tree를 가정한 색상 정보입니다.
   *
   * 트리의 균형 유지를 위해 사용됩니다.
   */
  color: "RED" | "BLACK";
}

/**
 * TreeMap 전용 iterator입니다.
 *
 * 정렬 순서를 기준으로 이전/다음 원소로 이동할 수 있도록 설계되었습니다.
 */
export class TreeMapIterator<Key, Value> extends MapIterator<Key, Value, OrderedKeyAdapter<Key>> {
  /**
   * 현재 가리키는 TreeEntry입니다.
   */
  protected _entry: TreeEntry<Key, Value> | null;
}

/**
 * TreeMap 설계 클래스입니다.
 *
 * 요구사항:
 * - 객체를 key로 사용할 수 있어야 합니다.
 * - O(log N)의 탐색 성능을 제공해야 합니다.
 * - key의 정렬 순서를 유지해야 합니다.
 * - lowerBound / upperBound와 같은 인접 탐색이 가능해야 합니다.
 * - 양방향 iteration이 가능해야 합니다.
 */
export class TreeMap<Key, Value> extends MapContainer<Key, Value, OrderedKeyAdapter<Key>> {
  /**
   * 트리의 루트 노드입니다.
   */
  protected _root: TreeEntry<Key, Value> | null;

  /**
   * 정렬 순서상 가장 작은 노드입니다.
   */
  protected _head: TreeEntry<Key, Value> | null;

  /**
   * 정렬 순서상 가장 큰 노드입니다.
   */
  protected _tail: TreeEntry<Key, Value> | null;

}