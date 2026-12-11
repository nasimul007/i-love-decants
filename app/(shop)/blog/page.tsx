import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, RouteView } from "@/components/ui/PageHero";
import { blogCovers, isoDay, listPosts } from "@/lib/blog";
import { dateLocale } from "@/lib/i18n";
import { getPrefs, getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic"; // posts are written in the admin

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Blog: perfume decant questions, answered — I Love Decants"), description: t("Short, clear answers about perfume decants in Bangladesh: what a decant is, how many sprays each size holds, how to order, and how to store it."), alternates: { canonical: "/blog" } };
}

/** Every question on its own page; this list links to them all, newest first. */
export default async function BlogPage() {
  const [t, { lang }, covers, posts] = await Promise.all([getT(), getPrefs(), blogCovers(), listPosts()]);
  return (
    <RouteView>
      <PageHero
        eyebrow={t("Blog")}
        title={t("Questions, answered.")}
        lead={t("Each question about perfume decants gets its own short page, with the answer first.")}
        noteTitle={t("Can't find yours?")}
        note={t("Message us on WhatsApp or Messenger and we will answer it.")}
        orb="rgba(238,234,243,.9)"
        compact
      />
      <section className="section">
        <div className="container blog-list">
          {!posts.length && <p>{t("No posts yet. Check back soon.")}</p>}
          {posts.map((p) => (
            <article className="faq-card blog-card" key={p.slug} lang={p.lang === "bn" ? "bn" : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {covers[p.slug] && <Link href={`/blog/${p.slug}`} tabIndex={-1} aria-hidden="true"><img className="blog-card-cover" src={`/api/images/${covers[p.slug]}`} alt="" loading="lazy" /></Link>}
              <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
              <p>{p.description}</p>
              <time dateTime={isoDay(p.published)}>{p.published.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" })}</time>
            </article>
          ))}
        </div>
      </section>
    </RouteView>
  );
}
