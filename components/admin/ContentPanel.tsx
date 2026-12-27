"use client";

import { useState } from "react";
import { useUI } from "@/components/providers/UIProvider";
import { useAdminCategories, useAdminFaqs, useAdminNotices, useAdminProducts } from "@/hooks/useServices";
import { adminApi } from "@/lib/api/admin";
import { Panel, emptyRow, inputStyle } from "./shared";
import { PhotoManager } from "./ProductEditor";
import { useApi } from "@/lib/api/client";

/** Messages of the moving notice bar under the navbar (all enabled ones scroll one after another). */
function NoticeEditor() {
  const notices = useAdminNotices();
  const { showToast } = useUI();
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<{ id: number; text: string } | null>(null);
  const [msg, setMsg] = useState("");

  const run = async (p: Promise<{ ok: boolean; error?: string }>, done?: string) => {
    const res = await p;
    if (!res.ok) { setMsg(res.error ?? "Something went wrong."); return false; }
    setMsg("");
    if (done) showToast(done);
    return true;
  };
  const add = () => void run(adminApi.addNotice(text), "Notice added.").then((ok) => ok && setText(""));
  const live = notices.filter((n) => n.enabled).length;

  return (
    <Panel title="Notice bar" subtitle={`Moving text under the navbar on every page. Add as many notices as you like; all switched-on notices scroll one after another. ${live} on now.`}>
      <div className="admin-field">
        <label htmlFor="noticeText">New notice</label>
        <textarea id="noticeText" rows={2} maxLength={300} placeholder="e.g. Eid offer: free delivery on all orders this week!" style={{ ...inputStyle, minHeight: 64 }}
          value={text} onChange={(e) => { setText(e.target.value); setMsg(""); }} />
        <small style={{ color: "var(--muted)" }}>{text.length}/300</small>
      </div>
      <div style={{ display: "flex", gap: ".6rem", margin: ".4rem 0 .2rem" }}>
        <button className="admin-btn primary" type="button" disabled={!text.trim()} onClick={add}>Add notice</button>
      </div>
      <p className="admin-form-msg" aria-live="polite" style={{ marginBottom: ".6rem" }}>{msg}</p>

      <table className="admin-table">
        <thead><tr><th>Notice</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {!notices.length && emptyRow(3, "No notices yet. The bar stays hidden until you add one.")}
          {notices.map((n) => (
            <tr key={n.id}>
              <td style={{ maxWidth: 380 }}>
                {editing?.id === n.id ? (
                  <textarea aria-label="Edit notice" rows={2} maxLength={300} style={{ ...inputStyle, minHeight: 56 }} value={editing.text} autoFocus
                    onChange={(e) => setEditing({ id: n.id, text: e.target.value })} />
                ) : <span style={{ fontSize: ".88rem", opacity: n.enabled ? 1 : 0.55 }}>{n.text}</span>}
              </td>
              <td><span className={`pill ${n.enabled ? "live" : "off"}`}>{n.enabled ? "On" : "Off"}</span></td>
              <td style={{ display: "flex", gap: ".4rem", flexWrap: "wrap" }}>
                {editing?.id === n.id ? (
                  <>
                    <button className="admin-btn primary" style={{ fontSize: ".75rem" }} type="button" onClick={() => void run(adminApi.editNotice(n.id, editing.text), "Notice updated.").then((ok) => ok && setEditing(null))}>Save</button>
                    <button className="admin-btn" style={{ fontSize: ".75rem" }} type="button" onClick={() => { setEditing(null); setMsg(""); }}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button className="admin-btn" style={{ fontSize: ".75rem", color: "var(--rose-deep)" }} type="button" onClick={() => { setEditing({ id: n.id, text: n.text }); setMsg(""); }}>Edit</button>
                    <button className="admin-btn" style={{ fontSize: ".75rem" }} type="button" onClick={() => void run(adminApi.setNoticeEnabled(n.id, !n.enabled), n.enabled ? "Notice turned off." : "Notice turned on.")}>{n.enabled ? "Turn off" : "Turn on"}</button>
                    <button className="admin-btn danger" style={{ fontSize: ".75rem" }} type="button" onClick={() => { if (window.confirm("Delete this notice?")) void run(adminApi.removeNotice(n.id), "Notice deleted."); }}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

/** Category create / rename / hide / delete, plus assigning each perfume to a category. */
function CategoryEditor() {
  const categories = useAdminCategories();
  const products = useAdminProducts();
  const { showToast } = useUI();
  const [msg, setMsg] = useState("");

  const run = async (p: Promise<{ ok: boolean; error?: string }>, done?: string) => {
    const res = await p;
    if (!res.ok) { setMsg(res.error ?? "Something went wrong."); return false; }
    setMsg("");
    if (done) showToast(done);
    return true;
  };

  return (
    <>
      <Panel title="Scent families" subtitle="The five families used as filters in the shop: Fresh, Floral, Amber, Woody and Fruity. They are fixed; hiding one also hides its perfumes.">
        <p className="admin-form-msg" aria-live="polite" style={{ marginBottom: ".8rem" }}>{msg}</p>
        <table className="admin-table">
          <thead><tr><th>Family</th><th>Perfumes</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td>{c.products}</td>
                <td><span className={`pill ${c.hidden ? "off" : "live"}`}>{c.hidden ? "Hidden" : "Visible"}</span></td>
                <td>
                  <button className="admin-btn" style={{ fontSize: ".75rem" }} type="button" onClick={() => void run(adminApi.setCategoryHidden(c.id, !c.hidden), c.hidden ? `${c.name} is visible again.` : `${c.name} hidden from the shop.`)}>{c.hidden ? "Show" : "Hide"}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <div style={{ height: "1.25rem" }} />
      <Panel title="Perfume families" subtitle="Choose which of the five families each perfume belongs to.">
        <table className="admin-table">
          <thead><tr><th>Perfume</th><th>Family</th></tr></thead>
          <tbody>
            {!products.length && emptyRow(2, "No perfumes.")}
            {products.map((p) => (
              <tr key={p.id}>
                <td><strong style={{ fontSize: ".9rem" }}>{p.name}</strong></td>
                <td>
                  <select aria-label={`Category of ${p.name}`} style={{ ...inputStyle, width: "auto", minHeight: 36, padding: ".3rem .6rem" }} value={p.family}
                    onChange={(e) => void run(adminApi.assignCategory(p.id, e.target.value), `${p.name} moved to ${e.target.value}.`)}>
                    {!categories.some((c) => c.name === p.family) && <option value={p.family}>{p.family}</option>}
                    {categories.map((c) => <option key={c.id} value={c.name}>{c.name}{c.hidden ? " (hidden)" : ""}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}

/** Frequently asked questions shown at the bottom of the homepage (and reached from the FAQ button in the navbar). */
function FaqEditor() {
  const faqs = useAdminFaqs();
  const { showToast } = useUI();
  const [draft, setDraft] = useState({ question: "", answer: "" });
  const [editing, setEditing] = useState<{ id: number; question: string; answer: string } | null>(null);
  const [msg, setMsg] = useState("");

  const run = async (p: Promise<{ ok: boolean; error?: string }>, done?: string) => {
    const res = await p;
    if (!res.ok) { setMsg(res.error ?? "Something went wrong."); return false; }
    setMsg("");
    if (done) showToast(done);
    return true;
  };
  const add = () => void run(adminApi.addFaq(draft.question, draft.answer), "Question added.").then((ok) => ok && setDraft({ question: "", answer: "" }));
  const small = { fontSize: ".75rem" } as const;

  return (
    <Panel title="FAQ" subtitle={`Questions and answers shown as a drop-down list at the bottom of the homepage. ${faqs.filter((f) => f.enabled).length} showing now.`}>
      <div className="admin-field">
        <label htmlFor="faqQ">New question</label>
        <input id="faqQ" type="text" maxLength={200} placeholder="e.g. How long does delivery take?" style={inputStyle} value={draft.question} onChange={(e) => { setDraft({ ...draft, question: e.target.value }); setMsg(""); }} />
      </div>
      <div className="admin-field">
        <label htmlFor="faqA">Answer</label>
        <textarea id="faqA" rows={3} maxLength={2000} style={{ ...inputStyle, minHeight: 84 }} value={draft.answer} onChange={(e) => { setDraft({ ...draft, answer: e.target.value }); setMsg(""); }} />
      </div>
      <div style={{ display: "flex", gap: ".6rem", margin: ".4rem 0 .2rem" }}>
        <button className="admin-btn primary" type="button" disabled={!draft.question.trim() || !draft.answer.trim()} onClick={add}>Add question</button>
      </div>
      <p className="admin-form-msg" aria-live="polite" style={{ marginBottom: ".6rem" }}>{msg}</p>

      <table className="admin-table">
        <thead><tr><th>Question &amp; answer</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {!faqs.length && emptyRow(3, "No questions yet. The FAQ section stays hidden until you add one.")}
          {faqs.map((f, i) => (
            <tr key={f.id}>
              <td style={{ maxWidth: 440 }}>
                {editing?.id === f.id ? (
                  <div style={{ display: "grid", gap: ".5rem" }}>
                    <input aria-label="Edit question" type="text" maxLength={200} style={inputStyle} value={editing.question} autoFocus onChange={(e) => setEditing({ ...editing, question: e.target.value })} />
                    <textarea aria-label="Edit answer" rows={3} maxLength={2000} style={{ ...inputStyle, minHeight: 76 }} value={editing.answer} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} />
                  </div>
                ) : (
                  <div style={{ opacity: f.enabled ? 1 : 0.55 }}>
                    <strong style={{ fontSize: ".88rem" }}>{f.question}</strong>
                    <p style={{ margin: ".2rem 0 0", fontSize: ".8rem", color: "var(--muted)" }}>{f.answer.length > 140 ? `${f.answer.slice(0, 140)}…` : f.answer}</p>
                  </div>
                )}
              </td>
              <td><span className={`pill ${f.enabled ? "live" : "off"}`}>{f.enabled ? "Showing" : "Hidden"}</span></td>
              <td style={{ display: "flex", gap: ".4rem", flexWrap: "wrap" }}>
                {editing?.id === f.id ? (
                  <>
                    <button className="admin-btn primary" style={small} type="button" onClick={() => void run(adminApi.editFaq(f.id, { question: editing.question, answer: editing.answer }), "Question updated.").then((ok) => ok && setEditing(null))}>Save</button>
                    <button className="admin-btn" style={small} type="button" onClick={() => { setEditing(null); setMsg(""); }}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button className="admin-btn" style={small} type="button" aria-label="Move up" disabled={i === 0} onClick={() => void run(adminApi.editFaq(f.id, { move: "up" }))}>↑</button>
                    <button className="admin-btn" style={small} type="button" aria-label="Move down" disabled={i === faqs.length - 1} onClick={() => void run(adminApi.editFaq(f.id, { move: "down" }))}>↓</button>
                    <button className="admin-btn" style={{ ...small, color: "var(--rose-deep)" }} type="button" onClick={() => { setEditing({ id: f.id, question: f.question, answer: f.answer }); setMsg(""); }}>Edit</button>
                    <button className="admin-btn" style={small} type="button" onClick={() => void run(adminApi.editFaq(f.id, { enabled: !f.enabled }), f.enabled ? "Question hidden." : "Question showing.")}>{f.enabled ? "Hide" : "Show"}</button>
                    <button className="admin-btn danger" style={small} type="button" onClick={() => { if (window.confirm("Delete this question?")) void run(adminApi.removeFaq(f.id), "Question deleted."); }}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

/** Which perfumes the home page shows (hero slideshow + "Find your easy reach"). */
function HomePerfumes() {
  const products = useAdminProducts();
  const { showToast } = useUI();
  const on = products.filter((p) => p.featured).length;
  return (
    <Panel title="Home page perfumes" subtitle={`Switch on the perfumes shown in the home page slideshow and the "Find your easy reach" row. ${on} on now${on ? "" : " (with none on, the home page shows no perfumes and leaves that row out)"}. A new perfume starts switched on. Hidden or sold-out perfumes are left out automatically.`}>
      <table className="admin-table">
        <thead><tr><th>Perfume</th><th>Family</th><th>On the home page</th></tr></thead>
        <tbody>
          {!products.length && emptyRow(3, "No perfumes yet.")}
          {products.map((p) => (
            <tr key={p.id}>
              <td><strong style={{ fontSize: ".9rem" }}>{p.name}</strong></td>
              <td style={{ color: "var(--muted)", fontSize: ".82rem" }}>{p.family}</td>
              <td>
                <label style={{ display: "inline-flex", alignItems: "center", gap: ".5rem", cursor: "pointer", minHeight: 44 }}>
                  <input type="checkbox" checked={p.featured} style={{ width: 20, height: 20, accentColor: "var(--rose-deep)" }}
                    onChange={async (e) => { const res = await adminApi.setFeatured(p.id, e.target.checked); showToast(res.ok ? `${p.name} ${e.target.checked ? "added to" : "removed from"} the home page.` : res.error ?? "Could not save."); }} />
                  <span className={`pill ${p.featured ? "live" : "off"}`}>{p.featured ? "Shown" : "Not shown"}</span>
                </label>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

/** Photos of past custom designs, shown as a gallery on the Engraved bottles page (/custom) (drawn sample bottle until the first photo). */
function CustomDesignPhotos() {
  const images = useApi<{ images: number[] }>("/api/custom-design").data?.images ?? [];
  return (
    <Panel title="Engraved bottles photos" subtitle="Photos of engraved bottles and designs you have made. They appear as a gallery on the Engraved Bottles page; without photos, the page shows the drawn sample bottle.">
      <PhotoManager p={{ id: "custom-design", name: "Engraved bottles", images }} hint="choose several at once or drag them in (up to 8). The first one shows first; use ← → to reorder." />
    </Panel>
  );
}

type BlogPostRow = { slug: string; title: string; description: string; body: string; lang: "en" | "bn"; published: string; visible: boolean };
type BlogDraft = Omit<BlogPostRow, "visible"> & { isNew: boolean };
/** Address text while it is being typed: a dash at the end stays, or "my-post" could never be typed. */
const slugTyping = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-/, "").slice(0, 80);
const slugify = (s: string) => slugTyping(s).replace(/-$/, "");
const BLOG_HELP = "Empty line = new paragraph · ## Heading · - bullet · 1. step · [link text](/products) · >> Line of text | Button | /products (a button card) · {{sprays}} on a line of its own, with an empty line before and after (sprays table) · {{delivery-dhaka}} / {{delivery-outside}} (delivery charge). Links may only go to this site (/…) or https:// pages.";

/** Blog posts: write, edit, hide or delete. Readers see only posts set to Showing. */
function BlogPosts() {
  const posts = useApi<BlogPostRow[]>("/api/admin/blog").data ?? [];
  const { showToast } = useUI();
  const [draft, setDraft] = useState<BlogDraft | null>(null);
  const [msg, setMsg] = useState("");
  const small = { fontSize: ".75rem" } as const;
  const run = async (p: Promise<{ ok: boolean; error?: string }>, done: string) => {
    const res = await p;
    if (!res.ok) { setMsg(res.error ?? "Something went wrong."); return false; }
    setMsg(""); showToast(done); return true;
  };
  const save = async () => {
    if (!draft) return;
    const { isNew, slug, ...d } = draft;
    if (await run(adminApi.saveBlogPost(isNew ? null : slug, isNew ? { slug: slugify(slug), ...d } : d), isNew ? "Post published." : "Post saved.")) setDraft(null);
  };
  const today = new Date().toISOString().slice(0, 10);
  return (
    <Panel title="Blog posts" subtitle={`Questions answered on the Blog page, one per post. ${posts.filter((p) => p.visible).length} showing now. Add a cover photo for each post in Blog photos below.`}>
      <div style={{ display: "flex", gap: ".6rem", marginBottom: ".8rem" }}>
        <button className="admin-btn primary" type="button" onClick={() => { setDraft({ isNew: true, slug: "", title: "", description: "", body: "", lang: "en", published: today }); setMsg(""); }}>New post</button>
      </div>
      {draft && (
        <div style={{ display: "grid", gap: ".2rem", marginBottom: "1rem", padding: "1rem", border: "1px solid var(--line)", borderRadius: ".9rem" }}>
          <h3 style={{ margin: "0 0 .4rem", fontSize: "1rem" }}>{draft.isNew ? "New post" : `Editing: ${draft.title}`}</h3>
          <div className="admin-field">
            <label htmlFor="bpTitle">Title <small style={{ color: "var(--muted)", fontWeight: 500 }}>— the question, as people would search it</small></label>
            <input id="bpTitle" type="text" maxLength={140} style={inputStyle} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value, ...(draft.isNew && draft.lang === "en" ? { slug: slugify(e.target.value) } : {}) })} />
          </div>
          <div className="admin-field">
            <label htmlFor="bpSlug">Address <small style={{ color: "var(--muted)", fontWeight: 500 }}>— /blog/{draft.slug || "…"} {draft.isNew ? "(a-z, 0-9 and dashes; it can't change later)" : "(fixed)"}</small></label>
            <input id="bpSlug" type="text" maxLength={80} style={inputStyle} value={draft.slug} disabled={!draft.isNew} onChange={(e) => setDraft({ ...draft, slug: slugTyping(e.target.value) })} />
          </div>
          <div className="admin-field">
            <label htmlFor="bpDesc">Summary <small style={{ color: "var(--muted)", fontWeight: 500 }}>— one sentence: shown on the blog list and in Google results</small></label>
            <input id="bpDesc" type="text" maxLength={300} style={inputStyle} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <div className="admin-field">
              <label htmlFor="bpLang">Language</label>
              <select id="bpLang" style={inputStyle} value={draft.lang} onChange={(e) => setDraft({ ...draft, lang: e.target.value as "en" | "bn" })}><option value="en">English</option><option value="bn">Bangla</option></select>
            </div>
            <div className="admin-field">
              <label htmlFor="bpDate">Date</label>
              <input id="bpDate" type="date" style={inputStyle} value={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.value })} />
            </div>
          </div>
          <div className="admin-field">
            <label htmlFor="bpBody">Text <small style={{ color: "var(--muted)", fontWeight: 500 }}>— {BLOG_HELP}</small></label>
            <textarea id="bpBody" rows={18} maxLength={30000} style={{ ...inputStyle, minHeight: 320, fontFamily: "inherit", lineHeight: 1.5 }} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: ".6rem" }}>
            <button className="admin-btn primary" type="button" disabled={!draft.title.trim() || !draft.slug || !draft.description.trim() || !draft.body.trim()} onClick={() => void save()}>{draft.isNew ? "Publish post" : "Save post"}</button>
            <button className="admin-btn" type="button" onClick={() => { setDraft(null); setMsg(""); }}>Cancel</button>
          </div>
        </div>
      )}
      <p className="admin-form-msg" aria-live="polite">{msg}</p>
      <table className="admin-table">
        <thead><tr><th>Post</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {!posts.length && emptyRow(4, "No posts yet. The Blog page stays empty until you add one.")}
          {posts.map((p) => (
            <tr key={p.slug}>
              <td style={{ maxWidth: 420 }}><strong lang={p.lang === "bn" ? "bn" : undefined}>{p.title}</strong> <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" style={{ fontSize: ".75rem" }}>View ↗</a></td>
              <td>{new Date(p.published).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
              <td><span className={`pill ${p.visible ? "live" : "off"}`}>{p.visible ? "Showing" : "Hidden"}</span></td>
              <td style={{ display: "flex", gap: ".4rem", flexWrap: "wrap" }}>
                <button className="admin-btn" style={{ ...small, color: "var(--rose-deep)" }} type="button" onClick={() => { setDraft({ isNew: false, slug: p.slug, title: p.title, description: p.description, body: p.body, lang: p.lang, published: p.published.slice(0, 10) }); setMsg(""); }}>Edit</button>
                <button className="admin-btn" style={small} type="button" onClick={() => void run(adminApi.saveBlogPost(p.slug, { visible: !p.visible }), p.visible ? "Post hidden." : "Post showing.")}>{p.visible ? "Hide" : "Show"}</button>
                <button className="admin-btn danger" style={small} type="button" onClick={() => { if (window.confirm(`Delete "${p.title}" and its cover photo? This can't be undone.`)) void run(adminApi.deleteBlogPost(p.slug), "Post deleted."); }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

/** One cover photo per blog post: shown at the top of the post, on the blog list and when the post is shared. */
function BlogPhotos() {
  const posts = useApi<{ slug: string; title: string; images: number[] }[]>("/api/blog-photos").data ?? [];
  return (
    <Panel title="Blog photos" subtitle="One cover photo per blog post. It shows at the top of the post, on the blog list, and as the picture when someone shares the post. To change it, delete the old photo and add a new one.">
      {posts.map((b) => (
        <div key={b.slug} style={{ marginBottom: "1rem" }}>
          <strong style={{ display: "block", marginBottom: ".2rem" }} lang={/[ঀ-৿]/.test(b.title) ? "bn" : undefined}>{b.title}</strong>
          <PhotoManager p={{ id: `blog-${b.slug}`, name: b.title, images: b.images }} max={1} hint="one cover photo; a wide (landscape) picture works best." />
        </div>
      ))}
    </Panel>
  );
}

type SitePage = { key: string; label: string; path: string; edited: string | null; title: string; lead: string; body: string };

/** Privacy Policy and Terms: edit the title, intro and text. Saved text shows exactly as typed (also on the Bangla site). */
function PagesEditor() {
  const pages = useApi<SitePage[]>("/api/admin/pages").data ?? [];
  const { showToast } = useUI();
  const [open, setOpen] = useState<SitePage | null>(null);
  const [msg, setMsg] = useState("");
  const save = async () => {
    if (!open) return;
    const res = await adminApi.savePage(open.key, { title: open.title, lead: open.lead, body: open.body });
    if (!res.ok) { setMsg(res.error ?? "Could not save."); return; }
    setMsg(""); setOpen(null); showToast(`${open.label} saved.`);
  };
  const reset = async (p: SitePage) => {
    if (!window.confirm(`Go back to the original ${p.label} text? Your edits will be lost.`)) return;
    const res = await adminApi.resetPage(p.key);
    if (res.ok) { setOpen(null); showToast(`${p.label} is back to the original text.`); } else setMsg(res.error ?? "Could not reset.");
  };
  return (
    <Panel title="Pages" subtitle="The Privacy Policy and Terms of Service pages (linked at the bottom of every page). Until you edit one, it shows the original text, translated on the Bangla site. Once you save, it shows exactly what you typed.">
      <table className="admin-table">
        <thead><tr><th>Page</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {pages.map((p) => (
            <tr key={p.key}>
              <td><strong>{p.label}</strong> <a href={p.path} target="_blank" rel="noreferrer" style={{ fontSize: ".75rem" }}>View ↗</a></td>
              <td><span className={`pill ${p.edited ? "live" : "off"}`}>{p.edited ? `Edited ${new Date(p.edited).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : "Original text"}</span></td>
              <td style={{ display: "flex", gap: ".4rem", flexWrap: "wrap" }}>
                <button className="admin-btn" style={{ fontSize: ".75rem", color: "var(--rose-deep)" }} type="button" onClick={() => { setOpen({ ...p }); setMsg(""); }}>Edit</button>
                {p.edited && <button className="admin-btn" style={{ fontSize: ".75rem" }} type="button" onClick={() => void reset(p)}>Back to original</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {open && (
        <div style={{ marginTop: "1rem", display: "grid", gap: ".2rem" }}>
          <h3 style={{ margin: "0 0 .4rem", fontSize: "1rem" }}>Editing: {open.label}</h3>
          <div className="admin-field">
            <label htmlFor="pageTitle">Title</label>
            <input id="pageTitle" type="text" maxLength={120} style={inputStyle} value={open.title} onChange={(e) => setOpen({ ...open, title: e.target.value })} />
          </div>
          <div className="admin-field">
            <label htmlFor="pageLead">Intro <small style={{ color: "var(--muted)", fontWeight: 500 }}>— the line under the title</small></label>
            <input id="pageLead" type="text" maxLength={300} style={inputStyle} value={open.lead} onChange={(e) => setOpen({ ...open, lead: e.target.value })} />
          </div>
          <div className="admin-field">
            <label htmlFor="pageBody">Text <small style={{ color: "var(--muted)", fontWeight: 500 }}>— start a line with &quot;## &quot; for a heading; leave an empty line between paragraphs.</small></label>
            <textarea id="pageBody" rows={18} maxLength={20000} style={{ ...inputStyle, minHeight: 320, fontFamily: "inherit", lineHeight: 1.5 }} value={open.body} onChange={(e) => setOpen({ ...open, body: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: ".6rem" }}>
            <button className="admin-btn primary" type="button" disabled={!open.title.trim() || !open.body.trim()} onClick={() => void save()}>Save page</button>
            <button className="admin-btn" type="button" onClick={() => { setOpen(null); setMsg(""); }}>Cancel</button>
          </div>
        </div>
      )}
      <p className="admin-form-msg" aria-live="polite">{msg}</p>
    </Panel>
  );
}

export function ContentPanel() {
  return (
    <>
      <HomePerfumes />
      <div style={{ height: "1.25rem" }} />
      <CustomDesignPhotos />
      <div style={{ height: "1.25rem" }} />
      <BlogPosts />
      <div style={{ height: "1.25rem" }} />
      <BlogPhotos />
      <div style={{ height: "1.25rem" }} />
      <PagesEditor />
      <div style={{ height: "1.25rem" }} />
      <NoticeEditor />
      <div style={{ height: "1.25rem" }} />
      <CategoryEditor />
      <div style={{ height: "1.25rem" }} />
      <FaqEditor />
    </>
  );
}
