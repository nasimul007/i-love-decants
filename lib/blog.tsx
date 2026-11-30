import "server-only";
import Link from "next/link";
import type { ReactNode } from "react";
import { DELIVERY_CHARGE } from "@/lib/config";
import { money } from "@/lib/format";
import { loadCatalog } from "@/lib/server/catalog";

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
    description: "A perfume decant is a small, genuine portion of a perfume, poured from the original bottle into a smaller bottle. Same perfume, smaller amount.",
    published: "2026-11-30",
    Body: () => (
      <>
        <p>A perfume decant is a small, genuine portion of a perfume, poured from an authentic original bottle into a smaller, travel-friendly bottle. Nothing is diluted or reformulated. Only the amount changes.</p>
        <h2>Is a decant the same as a sample?</h2>
        <p>No. A sample is usually one or two sprays. A decant holds enough to wear a scent properly for days or weeks, so you learn how it really sits on your skin.</p>
        <h2>Why do people buy decants?</h2>
        <ul>
          <li>To wear a perfume for several days before deciding whether a full bottle is worth it.</li>
          <li>To own several scents without paying for several full bottles.</li>
          <li>To carry a small bottle in a bag or on a trip.</li>
        </ul>
        <h2>What sizes are there?</h2>
        <p>At I Love Decants, sizes start at 3 ml. Each perfume page shows the sizes on offer and the price of each. See <Link href="/blog/how-many-sprays-in-a-perfume-decant">how many sprays each size holds</Link>.</p>
        <p><Link href="/products">Browse the perfume decants</Link> or read <Link href="/how-decants-work">how decants work</Link>.</p>
      </>
    ),
  },
  {
    slug: "how-many-sprays-in-a-perfume-decant",
    title: "How many sprays are in a perfume decant?",
    description: "It depends on the size: the table below shows about how many sprays each I Love Decants size holds, from 3 ml upwards.",
    published: "2026-11-30",
    Body: () => (
      <>
        <p>The number of sprays depends on the size of the decant. These are the numbers we use for each size we sell:</p>
        <SpraysTable />
        <p>The exact count changes a little with the sprayer and how fully you press it, so treat these as a guide.</p>
        <h2>Which size should I choose?</h2>
        <p>If you only want to try a scent, the smallest size is enough to wear it for several days. If you already know you like it, a bigger size lasts longer.</p>
        <p><Link href="/products">See every perfume and its sizes</Link>.</p>
      </>
    ),
  },
  {
    slug: "how-to-buy-perfume-decants-in-bangladesh",
    title: "How do you buy perfume decants in Bangladesh?",
    description: "Choose a perfume and size online, then pay cash when it arrives. Delivery takes 1–2 days inside Dhaka and 2–4 days outside Dhaka.",
    published: "2026-11-30",
    Body: () => (
      <>
        <p>At I Love Decants you choose a perfume and a size on the website, place the order, and pay cash when it arrives. There is no advance payment.</p>
        <h2>Step by step</h2>
        <ol>
          <li>Open <Link href="/products">the shop</Link> and pick a perfume.</li>
          <li>Choose a size and add it to your bag.</li>
          <li>At checkout, enter your name, phone number and address.</li>
          <li>Pay the rider in cash when your order arrives.</li>
        </ol>
        <h2>How much is delivery, and how long does it take?</h2>
        <ul>
          <li>Inside Dhaka city: {money(DELIVERY_CHARGE.insideDhaka)}, usually 1–2 business days after your order is confirmed.</li>
          <li>Outside Dhaka: {money(DELIVERY_CHARGE.outsideDhaka)}, usually 2–4 business days, depending on your area.</li>
        </ul>
        <p>The delivery charge is shown at checkout before you place the order.</p>
        <h2>Can I return a decant?</h2>
        <p>Decants are opened and filled to order, so they can't be returned once delivered. If you're unsure, <Link href="/contact">ask us before you buy</Link>. The full policy is on the <Link href="/delivery-returns">Delivery &amp; Returns</Link> page.</p>
      </>
    ),
  },
  {
    slug: "how-to-store-a-perfume-decant",
    title: "How should you store a perfume decant?",
    description: "Keep it cool, out of direct sunlight and steamy bathrooms, and standing upright. Stored that way, a decant keeps as well as the original bottle.",
    published: "2026-11-30",
    Body: () => (
      <>
        <p>Store a decant the way you would store any perfume: somewhere cool, away from direct sunlight and heat, and standing upright. Kept like this, a decant lasts just as well as the original bottle.</p>
        <h2>Three simple habits</h2>
        <ul>
          <li><strong>Keep it cool.</strong> Store it away from direct sunlight, heat and steamy bathrooms.</li>
          <li><strong>Keep it upright.</strong> A standing bottle has less contact with air, which helps the scent stay true.</li>
          <li><strong>Test it on your skin.</strong> A perfume shifts a little with your skin, so wear it properly before you judge it.</li>
        </ul>
        <p>Read more in <Link href="/how-decants-work">how decants work</Link>.</p>
      </>
    ),
  },
  {
    slug: "perfume-decant-ki",
    title: "পারফিউম ডেক্যান্ট কী?",
    description: "পারফিউম ডেক্যান্ট হলো আসল পারফিউমের বোতল থেকে ছোট বোতলে ঢালা একই পারফিউম। পারফিউম একই, শুধু পরিমাণ কম।",
    published: "2026-11-30",
    lang: "bn",
    Body: () => (
      <>
        <p>পারফিউম ডেক্যান্ট হলো আসল (অরিজিনাল) পারফিউমের বোতল থেকে ছোট একটি বোতলে ঢালা একই পারফিউম। এতে কিছু মেশানো হয় না, পারফিউমও বদলানো হয় না। বদলায় শুধু পরিমাণ।</p>
        <h2>স্যাম্পল আর ডেক্যান্ট কি একই?</h2>
        <p>না। স্যাম্পলে সাধারণত এক-দুইবার স্প্রে করার মতো পারফিউম থাকে। ডেক্যান্টে এতটা থাকে যে কয়েক দিন বা কয়েক সপ্তাহ ধরে পারফিউমটি ব্যবহার করে বোঝা যায় আপনার গায়ে এটি কেমন লাগে।</p>
        <h2>কেন মানুষ ডেক্যান্ট কেনে?</h2>
        <ul>
          <li>পুরো বোতল কেনার আগে কয়েক দিন পারফিউমটি ব্যবহার করে দেখতে।</li>
          <li>কয়েকটি পুরো বোতলের দাম না দিয়েই কয়েকটি পারফিউম রাখতে।</li>
          <li>ব্যাগে বা ভ্রমণে ছোট বোতল সঙ্গে রাখতে।</li>
        </ul>
        <h2>কোন সাইজ পাওয়া যায়?</h2>
        <p>I Love Decants-এ সাইজ শুরু হয় 3 ml থেকে। প্রতিটি পারফিউমের পেজে কোন কোন সাইজ আছে আর প্রতিটির দাম দেখা যায়। ঢাকার ভেতরে সাধারণত 1–2 দিনে আর ঢাকার বাইরে 2–4 দিনে ডেলিভারি হয়, আর পণ্য হাতে পেয়ে টাকা দেবেন (ক্যাশ অন ডেলিভারি)।</p>
        <p><Link href="/products">সব পারফিউম ডেক্যান্ট দেখুন</Link>।</p>
      </>
    ),
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);
