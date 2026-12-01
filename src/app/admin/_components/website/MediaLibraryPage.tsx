"use client";
import { App, Button, Input, Space, Typography } from "antd";
import { useState } from "react";
import { MediaGrid } from "./MediaPicker";

/** The uploads library: browse, search, upload, and copy an address to use anywhere. */
export default function MediaLibraryPage() {
  const { message } = App.useApp();
  const [picked, setPicked] = useState<string>("");
  return (
    <div>
      <h1 style={{ marginTop: 0, fontSize: 22 }}>Media library</h1>
      <Typography.Paragraph type="secondary">
        Pictures and PDFs used on the website. Click a file to copy its address; uploads are saved on this server. To use a picture on a page, choose it from the page editor.
      </Typography.Paragraph>
      {picked && (
        <Space.Compact style={{ marginBottom: 12, maxWidth: 560, width: "100%" }}>
          <Input readOnly value={picked} aria-label="File address" />
          <Button type="primary" onClick={() => navigator.clipboard.writeText(picked).then(() => message.success("Address copied")).catch(() => message.error("Could not copy"))}>Copy</Button>
        </Space.Compact>
      )}
      <MediaGrid selected={picked} onPick={(f) => setPicked(f.url)} />
    </div>
  );
}
