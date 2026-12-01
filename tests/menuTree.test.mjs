// Unit tests for the drag-and-drop menu editor's move logic. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { moveItem } from "../src/app/admin/_components/website/menuTree.ts";

const m = () => [
  { label: "Home", href: "/" },
  { label: "About", href: "#", children: [{ label: "Team", href: "/team/" }, { label: "History", href: "/history/" }] },
  { label: "Shop", href: "/shop/" },
  { label: "Contact", href: "/contact/" },
];
const labels = (items) => items.map((i) => (i.children ? `${i.label}[${labels(i.children)}]` : i.label)).join(",");

test("reorders top-level items before and after", () => {
  assert.equal(labels(moveItem(m(), [3], [0], "before", 3)), "Contact,Home,About[Team,History],Shop");
  assert.equal(labels(moveItem(m(), [0], [2], "after", 3)), "About[Team,History],Shop,Home,Contact");
  assert.equal(labels(moveItem(m(), [0], [3], "after", 3)), "About[Team,History],Shop,Contact,Home");
});

test("drops onto an item to make it the first sub-item, and out of a sub-menu again", () => {
  assert.equal(labels(moveItem(m(), [2], [1], "into", 3)), "Home,About[Shop,Team,History],Contact");
  assert.equal(labels(moveItem(m(), [3], [1, 1], "after", 3)), "Home,About[Team,History,Contact],Shop");
  assert.equal(labels(moveItem(m(), [1, 0], [0], "after", 3)), "Home,Team,About[History],Shop,Contact");
});

test("removes the sub-menu when its last item is dragged out", () => {
  const one = [{ label: "A", href: "#", children: [{ label: "B", href: "/b/" }] }, { label: "C", href: "/c/" }];
  const out = moveItem(one, [0, 0], [1], "after", 3);
  assert.equal(labels(out), "A,C,B");
  assert.equal(out[0].children, undefined);
});

test("refuses moves into itself or deeper than the limit", () => {
  assert.equal(moveItem(m(), [1], [1, 0], "into", 3), null);
  assert.equal(moveItem(m(), [1], [1], "before", 3), null);
  assert.equal(moveItem(m(), [1], [0], "into", 2), null); // About has sub-items: 3 levels with a limit of 2
  assert.notEqual(moveItem(m(), [2], [1, 0], "into", 3), null);
  assert.equal(moveItem(m(), [1], [3], "into", 2), null);
});
