import "server-only";
import Link from "next/link";
import type { ReactNode } from "react";
import { DELIVERY_CHARGE } from "@/lib/config";
import { money } from "@/lib/format";
import { loadCatalog } from "@/lib/server/catalog";
import { db } from "@/lib/db";

/**
 * The blog: one question per page, answered first, then the detail. Facts come only from the shop's own pages and
 * settings (sizes, sprays, delivery, returns), so a post never promises more than the shop does.
 * shortcut: posts live in code (a developer adds them); move them to the admin if the owner starts writing often.
 */
export interface Post {
  slug: string;
  /** The question, as people type it into Google. */
  title: string;
  /** One-sentence answer: the Google result text and the blog list summary. */
  description: string;
  /** YYYY-MM-DD */
  published: string;
  updated?: string;
  /** Posts are English unless marked; the Bangla ones are for people searching in Bangla. */
  lang?: "bn";
  Body: () => ReactNode | Promise<ReactNode>;
}

/** A call to action between paragraphs: one line and one button, leading the reader to the shop. */
function Cta({ text, href, label, secondary }: { text: string; href: string; label: string; secondary?: boolean }) {
  return (
    <aside className="blog-cta">
      <p>{text}</p>
      <Link className={`btn ${secondary ? "btn-secondary" : "btn-primary"} btn-small`} href={href}>{label} <span aria-hidden="true">→</span></Link>
    </aside>
  );
}

/** Sprays per size, as set in Admin → Inventory → Sizes on sale (the same numbers the shop shows). */
async function SpraysTable() {
  const { volumes, sprays } = await loadCatalog().catch(() => ({ volumes: [] as number[], sprays: {} }));
  const count = sprays as Record<number, number>;
  const rows = volumes.filter((v) => count[v] !== undefined);
  if (!rows.length) return null;
  return (
    <table className="blog-table">
      <thead><tr><th scope="col">Decant size</th><th scope="col">Sprays (about)</th></tr></thead>
      <tbody>{rows.map((v) => <tr key={v}><td>{v} ml</td><td>{count[v]}+</td></tr>)}</tbody>
    </table>
  );
}

export const POSTS: Post[] = [
  {
    slug: "what-is-a-perfume-decant",
    title: "What is a perfume decant?",
    description: "A perfume decant is a small amount of a real perfume, poured from the original bottle into a smaller one, so you can wear a scent before buying the full bottle.",
    published: "2026-11-30",
    Body: () => (
      <>
        <p>A perfume decant is a small amount of a real perfume, poured from the original bottle into a smaller travel bottle. We don&apos;t dilute it or change the formula, so it is the same perfume you would get in the full bottle.</p>
        <h2>Is a decant the same as a sample?</h2>
        <p>No. A sample usually holds one or two sprays. A decant holds enough to wear the scent for days or weeks, which is how you find out how it really sits on your skin.</p>
        <h2>Why do people buy decants?</h2>
        <p>Most people buy one to wear a perfume for a few days before deciding whether the full bottle is worth it. Others want several scents without paying for several full bottles, or simply a small bottle that fits in a bag or goes on a trip.</p>
        <Cta text="Want to try a scent before buying the bottle? Our decants start at 3 ml." href="/products" label="Shop decants" />
        <h2>What sizes are there?</h2>
        <p>Our sizes start at 3 ml. Each perfume page shows the sizes on offer and the price of each, and you can see <Link href="/blog/how-many-sprays-in-a-perfume-decant">how many sprays each size holds</Link>.</p>
        <p><Link href="/products">Browse the perfume decants</Link> or read <Link href="/how-decants-work">how decants work</Link>.</p>
      </>
    ),
  },
  {
    slug: "how-many-sprays-in-a-perfume-decant",
    title: "How many sprays are in a perfume decant?",
    description: "It depends on the size. The table shows roughly how many sprays each I Love Decants size holds, starting from 3 ml.",
    published: "2026-11-30",
    Body: () => (
      <>
        <p>It depends on the size of the bottle. These are the spray counts we use for each size we sell:</p>
        <SpraysTable />
        <p>Your own count will vary a little with the sprayer and how fully you press it, so treat these numbers as a guide.</p>
        <Cta text="Every perfume page shows the sizes you can order and the price of each." href="/products" label="See sizes and prices" />
        <h2>Which size should I choose?</h2>
        <p>If you only want to try a scent, the smallest size is enough for several days of wear. If you already know you like it, pick a bigger size so it lasts longer.</p>
      </>
    ),
  },
  {
    slug: "how-to-buy-perfume-decants-in-bangladesh",
    title: "How do you buy perfume decants in Bangladesh?",
    description: "Pick a perfume and a size on our website, then pay cash when it arrives. Delivery takes 1 to 2 days inside Dhaka and 2 to 4 days outside Dhaka.",
    published: "2026-11-30",
    Body: () => (
      <>
        <p>You pick a perfume and a size on our website, place the order, and pay cash when it arrives. You don&apos;t pay anything in advance.</p>
        <h2>Step by step</h2>
        <ol>
          <li>Open <Link href="/products">the shop</Link> and pick a perfume.</li>
          <li>Choose a size and add it to your bag.</li>
          <li>At checkout, enter your name, phone number and address.</li>
          <li>Pay the rider in cash when your order arrives.</li>
        </ol>
        <Cta text="Ready? Pick a perfume now and pay when it arrives." href="/products" label="Start shopping" />
        <h2>How much is delivery, and how long does it take?</h2>
        <ul>
          <li>Inside Dhaka city: {money(DELIVERY_CHARGE.insideDhaka)}, usually 1 to 2 business days after we confirm your order.</li>
          <li>Outside Dhaka: {money(DELIVERY_CHARGE.outsideDhaka)}, usually 2 to 4 business days, depending on your area.</li>
        </ul>
        <p>You see the delivery charge at checkout before you place the order.</p>
        <h2>Can I return a decant?</h2>
        <p>We open and fill each decant to order, so we can&apos;t take it back once it is delivered. If you&apos;re unsure about a scent, <Link href="/contact">ask us before you buy</Link>. The full policy is on the <Link href="/delivery-returns">Delivery &amp; Returns</Link> page.</p>
        <Cta text="Not sure which scent to pick? Tell us what you like and we will help." href="/contact" label="Ask us" secondary />
      </>
    ),
  },
  {
    slug: "how-to-store-a-perfume-decant",
    title: "How should you store a perfume decant?",
    description: "Keep it somewhere cool, out of direct sunlight and steamy bathrooms, and stand it upright. Stored like that, a decant keeps as well as the original bottle.",
    published: "2026-11-30",
    Body: () => (
      <>
        <p>Store a decant the way you would store any perfume: somewhere cool, away from direct sunlight, heat and steamy bathrooms, with the bottle standing upright. Kept like that, a decant lasts as well as the original bottle.</p>
        <h2>Why keep it upright?</h2>
        <p>A standing bottle has less contact with air, which helps the scent stay true.</p>
        <Cta text="Looking for your next scent? Try it in a small size first." href="/products" label="Browse perfumes" />
        <h2>Wear it before you judge it</h2>
        <p>A perfume shifts a little with your skin, so give it a proper wear before you decide how you feel about it.</p>
        <p>Read more in <Link href="/how-decants-work">how decants work</Link>.</p>
      </>
    ),
  },
  {
    slug: "perfume-decant-ki",
    title: "পারফিউম ডেক্যান্ট কী?",
    description: "পারফিউম ডেক্যান্ট হলো আসল পারফিউমের বোতল থেকে ছোট বোতলে ঢালা একই পারফিউম, যাতে পুরো বোতল কেনার আগে আপনি সেটি ব্যবহার করে দেখতে পারেন।",
    published: "2026-11-30",
    lang: "bn",
    Body: () => (
      <>
        <p>পারফিউম ডেক্যান্ট হলো আসল (অরিজিনাল) পারফিউমের বোতল থেকে ছোট একটি বোতলে ঢালা একই পারফিউম। আমরা এতে কিছু মেশাই না, ফর্মুলাও বদলাই না, তাই পুরো বোতলে যে পারফিউম পেতেন, এটিও সেটিই।</p>
        <h2>স্যাম্পল আর ডেক্যান্ট কি একই?</h2>
        <p>না। স্যাম্পলে সাধারণত এক-দুইবার স্প্রে করার মতো পারফিউম থাকে। ডেক্যান্টে এতটা থাকে যে কয়েক দিন বা কয়েক সপ্তাহ ধরে ব্যবহার করে বোঝা যায় আপনার গায়ে পারফিউমটি কেমন লাগে।</p>
        <h2>কেন মানুষ ডেক্যান্ট কেনে?</h2>
        <p>বেশিরভাগ মানুষ পুরো বোতল কেনার আগে কয়েক দিন পারফিউমটি ব্যবহার করে দেখতে ডেক্যান্ট কেনেন। কেউ কেউ কয়েকটি পুরো বোতলের দাম না দিয়েই কয়েকটি পারফিউম রাখতে চান, আবার কেউ ব্যাগে বা ভ্রমণে একটি ছোট বোতল সঙ্গে রাখতে চান।</p>
        <Cta text="পুরো বোতল কেনার আগে চেষ্টা করে দেখতে চান? আমাদের ডেক্যান্ট শুরু 3 ml থেকে।" href="/products" label="ডেক্যান্ট দেখুন" />
        <h2>কোন সাইজ পাওয়া যায়?</h2>
        <p>আমাদের সাইজ শুরু হয় 3 ml থেকে। প্রতিটি পারফিউমের পেজে কোন কোন সাইজ আছে আর প্রতিটির দাম দেখা যায়। ঢাকার ভেতরে সাধারণত 1 থেকে 2 দিনে আর ঢাকার বাইরে 2 থেকে 4 দিনে ডেলিভারি হয়, আর পণ্য হাতে পেয়ে টাকা দেবেন (ক্যাশ অন ডেলিভারি)।</p>
        <p><Link href="/products">সব পারফিউম ডেক্যান্ট দেখুন</Link>।</p>
      </>
    ),
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);

/** Cover photo id per post slug (uploaded in Admin → Content → Blog photos). Posts without one are left out. */
export async function blogCovers(): Promise<Record<string, number>> {
  const rows = await db.productImage.findMany({ where: { itemId: { startsWith: "blog-" } }, select: { id: true, itemId: true }, orderBy: [{ sort: "asc" }, { id: "asc" }] }).catch(() => []);
  const out: Record<string, number> = {};
  for (const r of rows) out[r.itemId!.slice(5)] ??= r.id;
  return out;
}
