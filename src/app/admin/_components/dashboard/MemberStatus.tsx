"use client";
import { EditOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input, Select, Space } from "antd";
import { useState } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import type { MemberRow } from "./types";

const REFERENCE_RE = /^[a-zA-Z0-9_\-/]{10,30}$/;
const REFERENCE_HELP = "10 to 30 letters, numbers, dashes, underscores or slashes.";

/** The server asks for a payment reference only when no payment is on record (the same rule as dashboardService). */
const needsReference = (row: MemberRow) => row.paymentStatus === "Pending" || !(row.paymentReferenceId || row.razorpayPaymentId);

/** Shows a member's status and lets the admin activate or deactivate them. */
export default function MemberStatus({ kind, row }: { kind: "thulir" | "membership"; row: MemberRow }) {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [isActive, setIsActive] = useState(row.isActive);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const askReference = isEditing && isActive && needsReference(row);
  const inputId = `ref-${row.id}`;

  const save = useMutation({
    mutationFn: () => api("PATCH", `/api/dashboard/${kind === "thulir" ? "thulir-members" : "memberships"}/${row.id}`, { isActive, ...(askReference ? { paymentReferenceId: reference.trim() } : {}) }),
    onSuccess: () => {
      message.success(isActive ? "Member activated" : "Member deactivated");
      setIsEditing(false);
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["admin", "memberships"] });
    },
    onError: (e) => { message.error(e.message || "Could not change the status. Please try again."); },
  });

  const check = (value: string) => {
    const v = value.trim();
    const msg = !v ? "Enter the payment reference ID to activate this member." : REFERENCE_RE.test(v) ? "" : `The payment reference ID must be ${REFERENCE_HELP.toLowerCase()}`;
    setError(msg);
    return !msg;
  };
  const submit = () => {
    if (askReference && !check(reference)) return;
    save.mutate();
  };
  const cancel = () => {
    setIsEditing(false);
    setIsActive(row.isActive);
    setReference("");
    setError("");
  };

  if (!isEditing) {
    return (
      <div className="dash-detail">
        <b>Status:</b> {row.isActive ? "Active" : "Inactive"}
        <Button type="text" size="small" icon={<EditOutlined />} aria-label="Change the status" onClick={() => setIsEditing(true)} />
      </div>
    );
  }

  return (
    <div className="dash-detail dash-detail--edit">
      <Space wrap align="start">
        <label>
          <b>Status</b>
          <Select value={isActive} onChange={(v) => { setIsActive(v); setError(""); }} style={{ width: 130, marginLeft: 8 }} options={[{ value: true, label: "Active" }, { value: false, label: "Inactive" }]} aria-label="Status" />
        </label>
        {askReference && (
          <div>
            <label htmlFor={inputId}><b>Payment reference ID</b></label>
            <Input
              id={inputId}
              value={reference}
              maxLength={30}
              status={error ? "error" : ""}
              aria-invalid={!!error}
              aria-describedby={`${inputId}-help`}
              onChange={(e) => { setReference(e.target.value); if (error) setError(""); }}
              onBlur={(e) => { if (e.target.value) check(e.target.value); }}
              style={{ width: 280, display: "block", marginTop: 4 }}
            />
            <div id={`${inputId}-help`} style={{ fontSize: 12, marginTop: 4, color: error ? "#cf1322" : "#666" }}>{error || `Needed because no payment is on record. ${REFERENCE_HELP}`}</div>
          </div>
        )}
        <Button onClick={cancel} disabled={save.isPending}>Cancel</Button>
        <Button type="primary" onClick={submit} loading={save.isPending} disabled={isActive === row.isActive}>Save status</Button>
      </Space>
    </div>
  );
}
