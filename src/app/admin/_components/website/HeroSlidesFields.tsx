"use client";
import { ArrowDownOutlined, ArrowUpOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Input, Popconfirm, Space, Typography } from "antd";
import type { HeroContent } from "@/lib/siteSettings";
import { MediaField } from "./MediaPicker";

const { Text } = Typography;
const MAX_SLIDES = 8;

/** The home banner slides: picture, small label and quote each; positions, colours and timing stay as designed. */
export function HeroSlidesFields({ slides, onChange }: { slides: HeroContent[]; onChange: (next: HeroContent[]) => void }) {
  return (
    <>
      <Text type="secondary" style={{ display: "block", marginBottom: 10 }}>The big picture at the top of the home page. Each slide has a picture, a small label and a short quote; their positions and colours stay as designed. Slides change every 9 seconds.</Text>
      {slides.map((h, i) => {
        const patch = (p: Partial<HeroContent>) => onChange(slides.map((x, k) => (k === i ? { ...x, ...p } : x)));
        const swap = (j: number) => { const n = slides.slice(); [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
        return (
          <div key={i} style={{ border: "1px solid #e6e9ee", borderRadius: 8, padding: 12, marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <Text strong>Slide {i + 1}</Text>
              <Space.Compact>
                <Button aria-label="Move slide up" icon={<ArrowUpOutlined />} disabled={i === 0} onClick={() => swap(i - 1)} />
                <Button aria-label="Move slide down" icon={<ArrowDownOutlined />} disabled={i === slides.length - 1} onClick={() => swap(i + 1)} />
                <Popconfirm title={`Remove slide ${i + 1}?`} okText="Remove" okButtonProps={{ danger: true }} disabled={slides.length <= 1} onConfirm={() => onChange(slides.filter((_, k) => k !== i))}>
                  <Button aria-label="Remove slide" danger icon={<DeleteOutlined />} disabled={slides.length <= 1} />
                </Popconfirm>
              </Space.Compact>
            </div>
            <Space direction="vertical" style={{ width: "100%" }}>
              <MediaField value={h.image} onChange={(v) => patch({ image: v })} />
              <Space.Compact block>
                <Space.Addon>Label</Space.Addon>
                <Input aria-label="Label" maxLength={60} value={h.label} onChange={(e) => patch({ label: e.target.value })} />
              </Space.Compact>
              <Input.TextArea aria-label="Quote" rows={2} maxLength={300} showCount value={h.quote} onChange={(e) => patch({ quote: e.target.value })} />
            </Space>
          </div>
        );
      })}
      {slides.length < MAX_SLIDES && <Button icon={<PlusOutlined />} onClick={() => onChange([...slides, { image: slides[0]?.image ?? "", label: "New slide", quote: "Write a short quote" }])}>Add slide</Button>}
    </>
  );
}
