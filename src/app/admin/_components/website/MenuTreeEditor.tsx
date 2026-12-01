"use client";
import { DeleteOutlined, HolderOutlined, PlusOutlined } from "@ant-design/icons";
import { App, Button, Card, Empty, Flex, Input, Popconfirm, Select, Tree, Typography } from "antd";
import type { TreeDataNode, TreeProps } from "antd";
import { useMemo, useState } from "react";
import type { MenuItem } from "@/app/(site)/_components/layout/header/menuData";
import { changeList, depthOf, itemAt as at, moveItem, type Path } from "./menuTree";
import type { Lookups } from "./types";

const { Text } = Typography;

const keyOf = (p: Path) => p.join("-");
const pathOf = (key: string): Path => key.split("-").map(Number);

/**
 * A menu as a tree: drag an item to reorder it, or drop it onto another item to make it a sub-item (up to `maxDepth`
 * levels). Click an item to change its text and link, add a sub-item or remove it.
 */
export function MenuTreeEditor({ items, onChange, pages, maxDepth = 3 }: { items: MenuItem[]; onChange: (next: MenuItem[]) => void; pages: Lookups["pages"]; maxDepth?: number }) {
  const { message } = App.useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const options = useMemo(
    () => [{ label: "Home", value: "/" }, { label: "No page (opens a sub-menu)", value: "#" }, ...pages.filter((p) => p.status === "published").map((p) => ({ label: p.title, value: `/${p.slug}/` }))],
    [pages]
  );

  const toNodes = (list: MenuItem[], base: Path): TreeDataNode[] =>
    list.map((it, i) => {
      const p = [...base, i];
      return { key: keyOf(p), title: <span>{it.label || "(no text)"} <Text type="secondary" style={{ fontSize: 12 }}>{it.href === "#" ? "sub-menu" : it.href}</Text></span>, children: it.children ? toNodes(it.children, p) : undefined };
    });
  const treeData = useMemo(() => toNodes(items, []), [items]); // eslint-disable-line react-hooks/exhaustive-deps
  const allKeys = useMemo(() => { const out: string[] = []; const w = (l: MenuItem[], b: Path) => l.forEach((it, i) => { out.push(keyOf([...b, i])); if (it.children) w(it.children, [...b, i]); }); w(items, []); return out; }, [items]);

  const onDrop: TreeProps["onDrop"] = (info) => {
    // antd: dropToGap false = onto the item (it becomes the first sub-item); otherwise just before or after it.
    const relative = info.dropPosition - Number(String(info.node.pos).split("-").pop());
    const where = !info.dropToGap ? "into" : relative === -1 ? "before" : "after";
    const next = moveItem(items, pathOf(String(info.dragNode.key)), pathOf(String(info.node.key)), where, maxDepth);
    if (!next) { message.warning(`That move isn't possible: menus go ${maxDepth} levels deep at most, and an item can't go inside itself.`); return; }
    setSelected(null);
    onChange(next);
  };

  const sel = selected && allKeys.includes(selected) ? pathOf(selected) : null;
  const item = sel ? at(items, sel) : null;
  const edit = (patch: Partial<MenuItem>) => sel && onChange(changeList(items, sel.slice(0, -1), (l) => l.map((x, i) => (i === sel[sel.length - 1] ? { ...x, ...patch } : x))));
  const addChild = () => sel && item && onChange(changeList(items, sel.slice(0, -1), (l) => l.map((x, i) => (i === sel[sel.length - 1] ? { ...x, children: [...(x.children ?? []), { label: "New item", href: "#" }] } : x))));
  const remove = () => { if (!sel) return; onChange(changeList(items, sel.slice(0, -1), (l) => l.filter((_, i) => i !== sel[sel.length - 1]))); setSelected(null); };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
      <div>
        <Text type="secondary" style={{ display: "block", marginBottom: 6, fontSize: 12 }}><HolderOutlined /> Drag to reorder. Drop onto an item to make it a sub-item (up to {maxDepth} levels).</Text>
        {items.length === 0 ? <Empty description="No menu items yet" image={Empty.PRESENTED_IMAGE_SIMPLE} /> : (
          <Tree
            draggable={{ icon: <HolderOutlined /> }}
            blockNode
            defaultExpandAll
            treeData={treeData}
            selectedKeys={selected ? [selected] : []}
            onSelect={(keys) => setSelected(keys.length ? String(keys[0]) : null)}
            onDrop={onDrop}
            style={{ border: "1px solid #eef0f3", borderRadius: 8, padding: 6 }}
          />
        )}
        <Button icon={<PlusOutlined />} style={{ marginTop: 8 }} onClick={() => { onChange([...items, { label: "New item", href: "#" }]); setSelected(String(items.length)); }}>Add menu item</Button>
      </div>
      <Card size="small" title={item ? "Edit item" : "Item"}>
        {!item || !sel ? <Text type="secondary">Click an item on the left to change it.</Text> : (
          <Flex vertical gap={10}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Text</div>
              <Input value={item.label} maxLength={80} onChange={(e) => edit({ label: e.target.value })} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Opens</div>
              <Select
                style={{ width: "100%" }}
                showSearch
                optionFilterProp="label"
                value={item.href}
                options={options.some((o) => o.value === item.href) ? options : [...options, { label: item.href, value: item.href }]}
                onChange={(v) => edit({ href: v })}
                popupRender={(menu) => (
                  <>
                    {menu}
                    <div style={{ padding: 8 }}>
                      <Input placeholder="Or paste a link and press Enter" onPressEnter={(e) => { const v = (e.target as HTMLInputElement).value.trim(); if (v) edit({ href: v }); }} />
                    </div>
                  </>
                )}
              />
            </div>
            <Flex gap={8} wrap>
              {sel.length + depthOf(item) - 1 < maxDepth && <Button icon={<PlusOutlined />} onClick={addChild}>Add sub-item</Button>}
              <Popconfirm title={`Remove “${item.label}”${item.children?.length ? " and its sub-items" : ""}?`} okText="Remove" okButtonProps={{ danger: true }} onConfirm={remove}>
                <Button danger icon={<DeleteOutlined />}>Remove</Button>
              </Popconfirm>
            </Flex>
          </Flex>
        )}
      </Card>
    </div>
  );
}
