"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { AdminSection, AdminSession } from "@/types";
import { ADMIN_SECTIONS } from "@/lib/services/admin";
import { adminApi } from "@/lib/api/admin";
import {
  CouponsPanel, CustomersPanel, SalesPanel, HistoryPanel, InventoryPanel, ManagersPanel, OverviewPanel, SizesPanel,
} from "./Panels";
import { OrdersPanel } from "./OrdersPanel";
import { ContentPanel } from "./ContentPanel";
import { ReviewsPanel } from "./ReviewsPanel";
import { useAdminReviews } from "@/hooks/useServices";
import { useUI } from "@/components/providers/UIProvider";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Modal } from "./shared";

/** Number of website reviews waiting for approval, on the Reviews tab. */
function PendingReviews() {
  const n = useAdminReviews().filter((r) => r.status === "pending").length;
  return n ? <span className="tab-count" aria-label={`, ${n} waiting`}>{n}</span> : null;
}

const NO_PASSWORDS = { current: "", next: "", again: "" };
/** The owner's own password (managers get theirs from the owner, in the Managers tab). */
function ChangePassword() {
  const { showToast } = useUI();
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(NO_PASSWORDS);
  const [msg, setMsg] = useState("");
  const close = () => { setOpen(false); setV(NO_PASSWORDS); setMsg(""); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (v.next !== v.again) { setMsg("The two new passwords do not match."); return; }
    const res = await adminApi.changePassword(v.current, v.next);
    if (!res.ok) { setMsg(res.error ?? "Could not save."); return; }
    close(); showToast("Password changed.");
  };
  const field = (k: keyof typeof v, label: string, autoComplete: string) => (
    <div className="admin-field"><label htmlFor={`own-${k}`}>{label}</label><PasswordInput id={`own-${k}`} autoComplete={autoComplete} value={v[k]} onChange={(e) => { setV({ ...v, [k]: e.target.value }); setMsg(""); }} /></div>
  );
  return (
    <>
      <button className="admin-signout" type="button" onClick={() => setOpen(true)}>Change password</button>
      <Modal open={open} onClose={close} title="Change your password" subtitle="At least 8 characters. You stay signed in here and are signed out on every other device.">
        <form className="mgr-form" onSubmit={submit} noValidate>
          {field("current", "Current password", "current-password")}
          {field("next", "New password", "new-password")}
          {field("again", "New password again", "new-password")}
          <p className="admin-form-msg" aria-live="polite">{msg}</p>
          <div className="mgr-modal-actions"><button className="admin-btn" type="button" onClick={close}>Cancel</button><button className="admin-btn primary" type="submit" disabled={!v.current || !v.next || !v.again}>Save password</button></div>
        </form>
      </Modal>
    </>
  );
}

type TabId = "overview" | "orders" | AdminSection | "managers";

interface Props {
  session: AdminSession;
  canSee: (section: AdminSection) => boolean;
}

export function Dashboard({ session, canSee }: Props) {
  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    ...ADMIN_SECTIONS.filter((s) => s.tab !== false && canSee(s.id)).map((s) => ({ id: s.id as TabId, label: s.label })),
    ...(session.role === "owner" ? [{ id: "managers" as TabId, label: "Managers" }] : []),
  ];
  const [tab, setTab] = useState<TabId>("overview");

  // If permissions are revoked while open, fall back to a tab that still exists.
  useEffect(() => {
    if (!tabs.some((t) => t.id === tab)) setTab("overview");
  }, [tabs, tab]);

  return (
    <div className="admin-dashboard is-active">
      <div className="admin-sticky">
      <div className="admin-topbar">
        <div className="admin-topbar-brand">
          <span style={{ width: 40, height: 40, display: "grid", placeItems: "center", borderRadius: "50%", background: "linear-gradient(145deg,var(--rose-deep),#795060)", color: "#fff", fontFamily: "var(--serif)", fontSize: "1.1rem", flexShrink: 0 }}>i</span>
          <div><strong>I Love Decants</strong><br /><small>Admin Dashboard</small></div>
        </div>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: ".65rem" }}>
          <a className="admin-signout" href="/" target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>View store ↗</a>
          <span className={`admin-role-badge ${session.role}`}>{session.role === "owner" ? "Owner" : "Manager"}</span>
          <span style={{ fontSize: ".83rem", color: "var(--muted)" }}>{session.name || session.username}</span>
          {session.role === "owner" && <ChangePassword />}
          <button className="admin-signout" type="button" onClick={() => void adminApi.logout()}>Sign out</button>
        </div>
      </div>

      <div className="admin-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} className={`admin-tab-btn${tab === t.id ? " is-active" : ""}`} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label}{t.id === "reviews" && <PendingReviews />}</button>
        ))}
      </div>
      </div>

      <div className="admin-tab-panel is-active">
        {tab === "overview" && <OverviewPanel canSee={canSee} />}
        {tab === "orders" && canSee("orders") && <OrdersPanel />}
        {tab === "content" && canSee("content") && <ContentPanel />}
        {tab === "inventory" && canSee("inventory") && <><InventoryPanel />{canSee("products") && <><div style={{ height: "1.25rem" }} /><SizesPanel /></>}</>}
        {tab === "customers" && canSee("customers") && <CustomersPanel />}
        {tab === "history" && canSee("history") && <HistoryPanel />}
        {tab === "coupons" && canSee("coupons") && <><SalesPanel /><div style={{ height: "1.25rem" }} /><CouponsPanel /></>}
        {tab === "reviews" && canSee("reviews") && <ReviewsPanel />}
        {tab === "managers" && session.role === "owner" && <ManagersPanel />}
      </div>
    </div>
  );
}
