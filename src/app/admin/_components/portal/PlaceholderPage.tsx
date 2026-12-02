"use client";
import { Card, Empty } from "antd";

/** Stand-in for an old-portal screen that has a menu entry but is not rebuilt yet. */
export default function PlaceholderPage({ title }: { title: string }) {
  return (
    <Card>
      <Empty
        description={
          <>
            <strong style={{ display: "block", fontSize: 16, marginBottom: 4 }}>{title}</strong>
            This page is not built yet. Its content will be added here.
          </>
        }
      />
    </Card>
  );
}
