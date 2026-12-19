import { CONFIG, DELIVERY_CHARGE } from "@/lib/config";
import { money } from "@/lib/format";

/**
 * Privacy Policy and Terms: the built-in text (translated through the Bangla dictionary). Staff can replace a page's
 * title, intro and text in Admin → Content → Pages (table SitePage); an edited page shows exactly as typed.
 * Drafted from what the site actually does; the owner should review it before launch.
 */
export type LegalKey = "privacy" | "terms";
export type Section = [heading: string, paragraphs: string[], slots?: Record<string, string>];
export interface LegalDoc { label: string; eyebrow: string; title: string; lead: string; updated: string; sections: Section[] }

export const LEGAL: Record<LegalKey, LegalDoc> = {
  privacy: {
    label: "Privacy Policy", eyebrow: "Privacy Policy", title: "Your details, kept to what we need.",
    lead: "What we collect when you shop with us, why we need it, and what you can ask us to change.", updated: "12 December 2026",
    sections: [
      ["Who we are", ["I Love Decants is an online perfume decant shop in Dhaka, Bangladesh. You can reach us on WhatsApp or by phone at {phone}."], { phone: CONFIG.phone }],
      ["What we collect", [
        "When you order: your name, phone number, delivery address and city, any delivery notes, what you ordered and any discount code you used.",
        "When you create an account: your name, phone number, email address and password. We store the password only in scrambled (hashed) form, so nobody at the shop can read it. To protect accounts, we also log each sign-in and sign-out (your email and the time).",
        "When you write a review: your name, star rating, your words and any photos you add.",
        "The contact form opens WhatsApp with your message. The website itself does not keep it.",
      ]],
      ["Why we use it", ["To confirm, pack and deliver your order, to look after your account, to show approved reviews, and to stop fraud and spam. To block repeated attempts (for example many orders in a row), we briefly check your device's internet address; we do not keep it."]],
      ["Who sees it", [
        "Our staff see your orders and account details so they can serve you. The delivery service that brings your parcel gets your name, phone number and address. Our hosting and database providers store the information for us.",
        "We do not sell your information or use it for advertising.",
      ]],
      ["Cookies and your browser", [
        "We use three small cookies: one keeps you signed in, and two remember your language and day or night mode. Your shopping bag is saved in your own browser. We use no advertising or tracking cookies.",
        "We count visits with Vercel Web Analytics, which uses no cookies and does not identify you.",
      ]],
      ["Reviews are public", ["Once we approve a review, your name, rating, words and photos appear on the website."]],
      ["How long we keep it", ["We keep order records for as long as we need them to run the shop and keep our accounts. You can ask us to delete your account at any time."]],
      ["Your choices", ["You can ask us what we hold about you, ask us to correct it, or ask us to delete your account. Message us on WhatsApp or call {phone}."], { phone: CONFIG.phone }],
      ["Changes", ["If we change this policy, we will update this page and the date at the top."]],
    ],
  },
  terms: {
    label: "Terms of Service", eyebrow: "Terms of Service", title: "The simple rules of shopping with us.",
    lead: "What you can expect from us, and what we ask of you, when you order from I Love Decants.", updated: "12 December 2026",
    sections: [
      ["Using this website", ["By ordering from us or using this website, you agree to these terms. If you have a question about them, ask us before you order."]],
      ["Our products", [
        "Our decants are small amounts of original perfumes, poured from authentic bottles into our own smaller bottles. Perfume brand names belong to their owners, and we are not connected to those brands.",
        "Perfume smells a little different on every person, so we describe each scent as well as we can but cannot promise you will like it. That is what the small sizes are for.",
      ]],
      ["Prices and payment", [
        "Prices are in Bangladeshi Taka (৳). Checkout shows the full amount, including the delivery charge, before you place the order. You pay in cash when your order arrives.",
        "If a price is shown wrongly on the website, we will tell you before delivery and you can cancel the order.",
      ]],
      ["Orders", ["We confirm every order by phone or WhatsApp. We may cancel an order we cannot confirm or cannot fill, for example if a perfume runs out. As you pay on delivery, you are never charged for a cancelled order."]],
      ["Delivery", ["Inside Dhaka city delivery costs {inside} and usually takes 1 to 2 business days after we confirm your order. Outside Dhaka it costs {outside} and usually takes 2 to 4 business days. Details are on our Delivery & Returns page."], { inside: money(DELIVERY_CHARGE.insideDhaka), outside: money(DELIVERY_CHARGE.outsideDhaka) }],
      ["Returns", ["We fill decants to order, so they cannot be returned once delivered. Unopened bottles can be exchanged within 3 days if the seal is intact. If something arrives damaged, message us with a photo within 24 hours of delivery. The full policy is on our Delivery & Returns page."]],
      ["Custom engraving", ["Engraved bottles are made to order, so please check the spelling before you confirm. We cannot take them back unless the mistake was ours."]],
      ["Discount codes", ["Each code has its own conditions, which you see when you apply it. Codes cannot be exchanged for cash, and we may end a code at any time."]],
      ["Your account", ["Please give correct details and keep your password to yourself. You are responsible for orders placed from your account."]],
      ["Reviews", ["Reviews must be honest and about your own experience. We read every review before it appears and may leave out or remove reviews that are abusive, off topic or spam."]],
      ["Fair use", ["Please do not misuse the website, for example by placing fake orders or sending automated requests. We may limit or block access that looks like abuse."]],
      ["Law and contact", ["These terms follow the laws of Bangladesh. For any question or complaint, message us on WhatsApp or call {phone}."], { phone: CONFIG.phone }],
    ],
  },
};

const fill = (s: string, slots?: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k: string) => slots?.[k] ?? m);

/** A page's text as one editable block: "## " starts a heading, an empty line separates paragraphs (English, slots filled). */
export const toText = (sections: Section[]) => sections.map(([h, ps, slots]) => [`## ${h}`, ...ps.map((p) => fill(p, slots))].join("\n\n")).join("\n\n");

/** The reverse of toText, for text typed in the admin. Text before the first heading becomes an untitled section. */
export function fromText(text: string): Section[] {
  const out: Section[] = [];
  for (const block of text.replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)) {
    const [first, ...rest] = block.split("\n");
    if (first.startsWith("## ")) out.push([first.slice(3).trim(), rest.length ? [rest.join(" ").trim()] : []]);
    else if (out.length) out[out.length - 1][1].push(block.replace(/\n/g, " "));
    else out.push(["", [block.replace(/\n/g, " ")]]);
  }
  return out;
}
