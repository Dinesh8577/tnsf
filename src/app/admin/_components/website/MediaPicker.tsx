"use client";
import { FilePdfOutlined, PictureOutlined, UploadOutlined } from "@ant-design/icons";
import { Alert, App, Button, Empty, Input, Modal, Spin, Upload } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useDebouncedValue } from "@/app/admin/_hooks/useDebouncedValue";
import { api } from "@/app/admin/_lib/apiClient";
import { type MediaFile } from "@/app/admin/_components/website/types";

/** Grid of the library's files with search and upload. Used by the picker modal and by the Media library page. */
export function MediaGrid({ accept, onPick, selected }: { accept?: "image" | "pdf"; onPick?: (f: MediaFile) => void; selected?: string }) {
  const { message } = App.useApp();
  const [q, setQ] = useState("");
  const qc = useQueryClient();
  const query = useDebouncedValue(q.trim(), 250);
  const library = useQuery({ queryKey: ["cms", "media", query], queryFn: () => api<{ files: MediaFile[] }>("GET", `/api/cms/media?q=${encodeURIComponent(query)}`), staleTime: 30_000 });
  const files = library.data ? (accept ? library.data.files.filter((f) => f.type === accept) : library.data.files) : null;

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return api<MediaFile & { size: number }>("POST", "/api/cms/media", form);
    },
    onSuccess: (saved) => {
      message.success("File uploaded");
      qc.invalidateQueries({ queryKey: ["cms", "media"] });
      onPick?.({ url: saved.url, name: saved.name, type: saved.type });
    },
    onError: (e) => { message.error(e.message || "Upload failed"); },
  });
  const busy = uploadMutation.isPending;
  const upload = (file: File) => uploadMutation.mutate(file);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <Input.Search allowClear placeholder="Search by file name" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 320 }} />
        <Upload accept=".jpg,.jpeg,.png,.gif,.webp,.pdf" showUploadList={false} beforeUpload={(f) => { upload(f); return false; }}>
          <Button icon={<UploadOutlined />} loading={busy}>Upload a file</Button>
        </Upload>
        <span style={{ color: "#888", fontSize: 12, alignSelf: "center" }}>JPG, PNG, GIF, WebP or PDF, up to 8 MB</span>
      </div>
      {library.error ? (
        <Alert type="error" showIcon message="Could not load the library" description={library.error.message} action={<Button onClick={() => library.refetch()}>Try again</Button>} />
      ) : files === null ? (
        <div style={{ textAlign: "center", padding: 40 }}><Spin /></div>
      ) : files.length === 0 ? (
        <Empty description="No files found" />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: 10, maxHeight: 460, overflowY: "auto" }}>
          {files.map((f) => (
            <button
              key={f.url}
              type="button"
              onClick={() => onPick?.(f)}
              title={f.name}
              style={{ border: selected === f.url ? "2px solid #003563" : "1px solid #e5e5e5", borderRadius: 6, padding: 4, background: "#fff", cursor: onPick ? "pointer" : "default", textAlign: "left" }}
            >
              <div style={{ height: 90, display: "grid", placeItems: "center", background: "#fafafa", overflow: "hidden", borderRadius: 4 }}>
                {f.type === "image" ? <img src={f.url} alt="" loading="lazy" style={{ maxWidth: "100%", maxHeight: 90, objectFit: "contain" }} /> : <FilePdfOutlined style={{ fontSize: 34, color: "#c0392b" }} />}
              </div>
              <div style={{ fontSize: 11, marginTop: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name.split("/").pop()}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** A field that shows the chosen image / file and opens the library to change it. */
export function MediaField({ value, onChange, accept = "image" }: { value?: string; onChange: (url: string) => void; accept?: "image" | "pdf" }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div style={{ width: 72, height: 72, border: "1px solid #e5e5e5", borderRadius: 6, background: "#fafafa", display: "grid", placeItems: "center", overflow: "hidden", flex: "none" }}>
          {value ? accept === "image" ? <img src={value} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} /> : <FilePdfOutlined style={{ fontSize: 28, color: "#c0392b" }} /> : <PictureOutlined style={{ fontSize: 24, color: "#bbb" }} />}
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <Button size="small" onClick={() => setOpen(true)}>{value ? "Change" : accept === "image" ? "Choose image" : "Choose PDF"}</Button>
          {value && <Button size="small" danger type="link" style={{ padding: 0, height: "auto" }} onClick={() => onChange("")}>Remove</Button>}
        </div>
      </div>
      <Input size="small" style={{ marginTop: 8 }} placeholder="or paste an address" value={value} onChange={(e) => onChange(e.target.value)} />
      <Modal open={open} onCancel={() => setOpen(false)} footer={null} width={760} title={accept === "image" ? "Choose an image" : "Choose a PDF"} destroyOnHidden>
        <MediaGrid accept={accept} selected={value} onPick={(f) => { onChange(f.url); setOpen(false); }} />
      </Modal>
    </div>
  );
}
