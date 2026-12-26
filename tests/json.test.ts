import linq from "../src";

const json = (x: unknown) => JSON.parse(JSON.stringify(x));
const items = [
  { id: 1, kind: "a" },
  { id: 2, kind: "b" },
  { id: 3, kind: "a" },
];

describe("JSON.stringify", () => {
  test("lists are arrays, also inside other objects", () => {
    expect(json(linq(items).toList())).toEqual(items);
    expect(json(linq(items).toExtendedList().chunk(2))).toEqual([[items[0], items[1]], [items[2]]]);
    expect(json({ list: linq([1, 2]), none: linq.empty() })).toEqual({ list: [1, 2], none: [] });
  });
  test("a query gives its results, not its source", () => {
    expect(json(linq(items).where((x) => x.id > 1).select((x) => x.id))).toEqual([2, 3]);
    expect(json(linq(items).orderByDescending((x) => x.id).take(1))).toEqual([items[2]]);
    expect(json(linq(new Set([1, 1, 2])))).toEqual([1, 2]);
    expect(json(linq.range(1, 3))).toEqual([1, 2, 3]);
  });
  test("a query can still be used afterwards", () => {
    const query = linq(items).where((x) => x.id > 1);
    expect([json(query), json(query), query.toArray()]).toEqual([items.slice(1), items.slice(1), items.slice(1)]);
  });
  test("groups keep their key", () => {
    expect(json(linq(items).groupBy((x) => x.kind))).toEqual([
      { key: "a", items: [items[0], items[2]] },
      { key: "b", items: [items[1]] },
    ]);
  });
  test("hash sets are arrays and dictionaries are objects", () => {
    expect(json(linq([1, 1, 2]).toHashSet())).toEqual([1, 2]);
    expect(json(linq(items).toDictionary((x) => x.id, (x) => x.kind))).toEqual({ 1: "a", 2: "b", 3: "a" });
  });
});
