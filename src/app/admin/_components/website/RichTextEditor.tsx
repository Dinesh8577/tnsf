"use client";
import {
  AlignCenterOutlined, AlignLeftOutlined, AlignRightOutlined, BoldOutlined, ItalicOutlined, LinkOutlined, OrderedListOutlined,
  PictureOutlined, RedoOutlined, StrikethroughOutlined, UnderlineOutlined, UndoOutlined, UnorderedListOutlined,
} from "@ant-design/icons";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Button, Divider, Input, Modal, Select, Space, Tooltip } from "antd";
import { useEffect, useState, type ReactNode } from "react";
import { MediaGrid } from "./MediaPicker";

/** Where a picture sits in the text, as inline styles the site's sanitisers (cleanContent, cleanRich) keep. */
const POSITIONS = {
  block: "display: block; margin: 0 0 12px 0",
  left: "float: left; margin: 0 16px 12px 0",
  center: "display: block; margin: 0 auto 12px auto",
  right: "float: right; margin: 0 0 12px 16px",
} as const;
type Position = keyof typeof POSITIONS;
/** Picture width as a share of the text column; "auto" keeps the picture's own size (never wider than the column). */
const SIZES = ["auto", "25", "33", "50", "75", "100"] as const;
type Size = (typeof SIZES)[number];

const imageStyle = (pos: Position, size: Size) => `${POSITIONS[pos]}; ${size === "auto" ? "" : `width: ${size}%; `}max-width: 100%`;
/** Reads position and size back from a picture's style (older pictures without one count as "on its own line"). */
function readImageStyle(style: string): { pos: Position; size: Size } {
  const pos: Position = /float:\s*left/.test(style) ? "left" : /float:\s*right/.test(style) ? "right" : /margin:[^;]*auto/.test(style) ? "center" : "block";
  const w = /(?:^|;)\s*width:\s*(\d+)%/.exec(style)?.[1];
  return { pos, size: (SIZES as readonly string[]).includes(w ?? "") ? (w as Size) : "auto" };
}

/** The image node, with a `style` attribute so its position survives saving and loading. */
const PositionedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: { default: null, parseHTML: (el) => el.getAttribute("style"), renderHTML: (a) => (a.style ? { style: a.style } : {}) },
    };
  },
});

const BLOCKS = [
  { value: "p", label: "Paragraph" },
  { value: "h2", label: "Heading 2" },
  { value: "h3", label: "Heading 3" },
  { value: "h4", label: "Heading 4" },
  { value: "quote", label: "Quote" },
];

function Tool({ title, active, onClick, children, disabled }: { title: string; active?: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <Tooltip title={title}>
      <Button size="small" type={active ? "primary" : "text"} aria-label={title} aria-pressed={active} onClick={onClick} disabled={disabled} icon={children} />
    </Tooltip>
  );
}

function Toolbar({ editor, onImage, onLink }: { editor: Editor; onImage: () => void; onLink: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 2 }) ? "h2" : e.isActive("heading", { level: 3 }) ? "h3" : e.isActive("heading", { level: 4 }) ? "h4" : e.isActive("blockquote") ? "quote" : "p",
      bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"), strike: e.isActive("strike"),
      bullet: e.isActive("bulletList"), ordered: e.isActive("orderedList"), link: e.isActive("link"), image: e.isActive("image"),
      left: e.isActive({ textAlign: "left" }), center: e.isActive({ textAlign: "center" }), right: e.isActive({ textAlign: "right" }),
      imageStyle: (e.getAttributes("image").style as string | null) ?? "",
      undo: e.can().undo(), redo: e.can().redo(),
    }),
  });
  const setBlock = (v: string) => {
    const c = editor.chain().focus();
    if (v === "p") c.setParagraph().run();
    else if (v === "quote") c.setParagraph().toggleBlockquote().run();
    else c.setHeading({ level: Number(v[1]) as 2 | 3 | 4 }).run();
  };
  const img = readImageStyle(s.imageStyle);
  const setImage = (pos: Position, size: Size) => editor.chain().focus().updateAttributes("image", { style: imageStyle(pos, size) }).run();
  return (
    <Space size={2} wrap style={{ padding: 6, borderBottom: "1px solid #e5e5e5", background: "#fafafa" }}>
      <Select size="small" value={s.block} options={BLOCKS} onChange={setBlock} style={{ width: 120 }} aria-label="Text style" />
      <Divider type="vertical" />
      <Tool title="Bold (Ctrl+B)" active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}><BoldOutlined /></Tool>
      <Tool title="Italic (Ctrl+I)" active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}><ItalicOutlined /></Tool>
      <Tool title="Underline (Ctrl+U)" active={s.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}><UnderlineOutlined /></Tool>
      <Tool title="Strikethrough" active={s.strike} onClick={() => editor.chain().focus().toggleStrike().run()}><StrikethroughOutlined /></Tool>
      <Divider type="vertical" />
      <Tool title="Bulleted list" active={s.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}><UnorderedListOutlined /></Tool>
      <Tool title="Numbered list" active={s.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}><OrderedListOutlined /></Tool>
      <Divider type="vertical" />
      <Tool title="Align left" active={s.left} onClick={() => editor.chain().focus().setTextAlign("left").run()}><AlignLeftOutlined /></Tool>
      <Tool title="Align centre" active={s.center} onClick={() => editor.chain().focus().setTextAlign("center").run()}><AlignCenterOutlined /></Tool>
      <Tool title="Align right" active={s.right} onClick={() => editor.chain().focus().setTextAlign("right").run()}><AlignRightOutlined /></Tool>
      <Divider type="vertical" />
      <Tool title="Link" active={s.link} onClick={onLink}><LinkOutlined /></Tool>
      <Tool title="Insert picture" onClick={onImage}><PictureOutlined /></Tool>
      <Tool title="Horizontal line" onClick={() => editor.chain().focus().setHorizontalRule().run()}><span style={{ fontWeight: 700 }}>—</span></Tool>
      {s.image && (
        <>
          <Select
            size="small" value={img.pos} style={{ width: 190 }} aria-label="Picture alignment"
            onChange={(p: Position) => setImage(p, img.size)}
            options={[{ value: "block", label: "Picture: left, on its own line" }, { value: "center", label: "Picture: centred" }, { value: "left", label: "Picture: left, text wraps" }, { value: "right", label: "Picture: right, text wraps" }]}
          />
          <Select
            size="small" value={img.size} style={{ width: 150 }} aria-label="Picture size"
            onChange={(z: Size) => setImage(img.pos, z)}
            options={SIZES.map((z) => ({ value: z, label: z === "auto" ? "Size: original" : z === "100" ? "Size: full width" : `Size: ${z}% wide` }))}
          />
        </>
      )}
      <Divider type="vertical" />
      <Tool title="Undo (Ctrl+Z)" disabled={!s.undo} onClick={() => editor.chain().focus().undo().run()}><UndoOutlined /></Tool>
      <Tool title="Redo (Ctrl+Y)" disabled={!s.redo} onClick={() => editor.chain().focus().redo().run()}><RedoOutlined /></Tool>
    </Space>
  );
}

/**
 * Visual (WYSIWYG) editor for rich text: headings, bold, italic, underline, lists, alignment, links, pictures with a
 * position, horizontal lines. Reads and writes HTML, so it fits wherever an HTML string is stored. Works as an antd
 * Form.Item control (`value` / `onChange`).
 */
export function RichTextEditor({ value, onChange, minHeight = 220 }: { value?: string; onChange?: (html: string) => void; minHeight?: number }) {
  const [picking, setPicking] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, autolink: true } }),
      PositionedImage.configure({ inline: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value ?? "",
    onUpdate: ({ editor: e }) => onChange?.(e.isEmpty ? "" : e.getHTML()),
  });
  // Outside changes (another block picked, the form reset) replace the content; our own typing does not loop back.
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if ((value ?? "") !== current) editor.commands.setContent(value ?? "", { emitUpdate: false });
  }, [editor, value]);

  const openLink = () => {
    setHref((editor?.getAttributes("link").href as string) ?? "");
    setLinkOpen(true);
  };
  const saveLink = () => {
    const c = editor!.chain().focus().extendMarkRange("link");
    if (href.trim()) c.setLink({ href: href.trim() }).run();
    else c.unsetLink().run();
    setLinkOpen(false);
  };

  return (
    <div className="tnsf-rte" style={{ border: "1px solid #d9d9d9", borderRadius: 6, overflow: "hidden", background: "#fff" }}>
      <style>{`.tnsf-rte .ProseMirror{min-height:${minHeight}px;max-height:560px;overflow:auto;padding:10px 12px;outline:none;line-height:1.6}
.tnsf-rte .ProseMirror:focus-visible{box-shadow:inset 0 0 0 2px #1677ff33}
.tnsf-rte .ProseMirror p{margin:0 0 .6em}.tnsf-rte .ProseMirror h2,.tnsf-rte .ProseMirror h3,.tnsf-rte .ProseMirror h4{margin:.6em 0 .4em}
.tnsf-rte .ProseMirror img{max-width:100%;height:auto}.tnsf-rte .ProseMirror img.ProseMirror-selectednode{outline:2px solid #1677ff}
.tnsf-rte .ProseMirror blockquote{border-left:3px solid #ddd;margin:0 0 .6em;padding-left:12px;color:#555}
.tnsf-rte .ProseMirror a{color:#1677ff;text-decoration:underline}
.tnsf-rte .ProseMirror::after{content:"";display:block;clear:both}`}</style>
      {editor && <Toolbar editor={editor} onImage={() => setPicking(true)} onLink={openLink} />}
      <EditorContent editor={editor} />
      <Modal open={picking} onCancel={() => setPicking(false)} footer={null} width={760} title="Insert a picture" destroyOnHidden>
        <MediaGrid accept="image" onPick={(f) => { editor?.chain().focus().setImage({ src: f.url, alt: "" }).updateAttributes("image", { style: imageStyle("center", "auto") }).run(); setPicking(false); }} />
      </Modal>
      <Modal open={linkOpen} onCancel={() => setLinkOpen(false)} onOk={saveLink} okText="Save link" title="Link" destroyOnHidden>
        <Input autoFocus placeholder="https://… or /page-address/" value={href} onChange={(e) => setHref(e.target.value)} onPressEnter={saveLink} />
        <div style={{ fontSize: 12, color: "#888", marginTop: 6 }}>Select the words to link first. Leave empty to remove the link.</div>
      </Modal>
    </div>
  );
}
