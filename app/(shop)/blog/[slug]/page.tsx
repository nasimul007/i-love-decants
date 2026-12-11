import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RouteView } from "@/components/ui/PageHero";
import { JsonLd, breadcrumbs } from "@/components/ui/JsonLd";
import { POSTS, blogCovers, postBySlug } from "@/lib/blog";
import { SITE_URL } from "@/lib/config";
import { dateLocale } from "@/lib/i18n";
import { getPrefs, getT } from "@/lib/i18n/server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  const cover = (await blogCovers())[post.slug];
  return {
    title: `${post.title} — I Love Decants`, description: post.description, alternates: { canonical: path },
    openGraph: { type: "article", siteName: "I Love Decants", url: path, title: post.title, description: post.description, publishedTime: post.published, modifiedTime: post.updated ?? post.published, ...(cover ? { images: [`/api/images/${cover}`] } : {}) },
  };
}

/** One question per page: the answer first, a byline and dates (Google's "who and when"), links to the shop. */
export default async function BlogPostPage({ params }: Props) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  const [t, { lang }, covers] = await Promise.all([getT(), getPrefs(), blogCovers()]);
  const cover = covers[post.slug];
  const day = (d: string) => new Date(d).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });
  const path = `/blog/${post.slug}`;
  const others = POSTS.filter((p) => p.slug !== post.slug);
  const team = { "@type": "Organization", name: "I Love Decants", url: SITE_URL };
  return (
    <RouteView>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.description,
        url: SITE_URL + path, mainEntityOfPage: SITE_URL + path, inLanguage: post.lang ?? "en",
        datePublished: `${post.published}T00:00:00+06:00`, dateModified: `${post.updated ?? post.published}T00:00:00+06:00`,
        author: team, publisher: team, ...(cover ? { image: `${SITE_URL}/api/images/${cover}` } : {}),
      }} />
      <JsonLd data={breadcrumbs(SITE_URL, [["Home", "/"], ["Blog", "/blog"], [post.title, path]])} />
      <section className="section">
        <div className="container blog-post">
          <nav className="breadcrumb" aria-label={t("Breadcrumb")}>
            <Link href="/blog">{t("Blog")}</Link><span aria-hidden="true">/</span><span aria-current="page" lang={post.lang}>{post.title}</span>
          </nav>
          <article lang={post.lang}>
            <h1>{post.title}</h1>
            <p className="blog-byline">
              {t("By the")} <Link href="/how-we-work">{t("I Love Decants team")}</Link> · <time dateTime={post.published}>{day(post.published)}</time>
              {post.updated && <> · {t("Updated")} <time dateTime={post.updated}>{day(post.updated)}</time></>}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cover && <img className="blog-cover" src={`/api/images/${cover}`} alt={post.title} />}
            <div className="blog-body"><post.Body /></div>
          </article>
          <aside className="blog-more" aria-labelledby="moreTitle">
            <h2 id="moreTitle">{t("More questions")}</h2>
            <ul>{others.map((p) => <li key={p.slug} lang={p.lang}><Link href={`/blog/${p.slug}`}>{p.title}</Link></li>)}</ul>
            <Link className="btn btn-primary" href="/products">{t("Shop perfume decants")}</Link>
          </aside>
        </div>
      </section>
    </RouteView>
  );
}
