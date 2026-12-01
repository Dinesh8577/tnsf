// Pure menu-tree operations for the drag-and-drop menu editor (MenuTreeEditor). Plain TypeScript (annotations only) so
// the unit tests can run it with Node directly.

export type MenuNode = { label: string; href: string; children?: MenuNode[] };
/** Path to one item: indexes down the tree, e.g. [1, 0] is the first child of the second item. */
export type Path = number[];

export const depthOf = (it: MenuNode): number => 1 + Math.max(0, ...(it.children ?? []).map(depthOf));
export const itemAt = (items: MenuNode[], p: Path): MenuNode => p.slice(1).reduce((it, i) => it.children![i], items[p[0]]);

/** The list holding the children of `parent` (the top list for []), changed by `fn`; an emptied child list is dropped. */
export function changeList(items: MenuNode[], parent: Path, fn: (list: MenuNode[]) => MenuNode[]): MenuNode[] {
  if (parent.length === 0) return fn(items);
  const [head, ...rest] = parent;
  return items.map((it, i) => {
    if (i !== head) return it;
    const kids = changeList(it.children ?? [], rest, fn);
    return kids.length ? { ...it, children: kids } : { label: it.label, href: it.href };
  });
}

/**
 * Moves the item at `from` before, after or into (as the first sub-item of) the item at `target`. Returns null when the
 * move is not allowed: onto itself or one of its own sub-items, or deeper than `maxDepth` levels.
 */
export function moveItem(items: MenuNode[], from: Path, target: Path, where: "before" | "after" | "into", maxDepth: number): MenuNode[] | null {
  const key = (p: Path) => p.join("-");
  if (key(target) === key(from) || key(target).startsWith(key(from) + "-")) return null;
  const dragged = itemAt(items, from);
  const newDepth = (where === "into" ? target.length + 1 : target.length) + depthOf(dragged) - 1;
  if (newDepth > maxDepth) return null;
  const without = changeList(items, from.slice(0, -1), (l) => l.filter((_, i) => i !== from[from.length - 1]));
  // Removing the item shifts later siblings (and their sub-trees) up by one.
  const d = from.length - 1;
  const t = target.map((v, i) => (i === d && key(target.slice(0, d)) === key(from.slice(0, d)) && v > from[d] ? v - 1 : v));
  if (where === "into") return changeList(without, t, (l) => [dragged, ...l]);
  return changeList(without, t.slice(0, -1), (l) => {
    const n = l.slice();
    n.splice(t[t.length - 1] + (where === "after" ? 1 : 0), 0, dragged);
    return n;
  });
}
