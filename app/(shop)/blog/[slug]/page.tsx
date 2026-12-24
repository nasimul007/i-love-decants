import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RouteView } from "@/components/ui/PageHero";
import { JsonLd, breadcrumbs } from "@/components/ui/JsonLd";
import { PostBody, blogCovers, getPost, isoDay, listPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/config";
import { dateLocale } from "@/lib/i18n";
import { getPrefs, getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic"; // posts are written in the admin
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  const cover = (await blogCovers())[post.slug];
  return {
    title: `${post.title} — I Love Decants`, description: post.description, alternates: { canonical: path },
    openGraph: { type: "article", siteName: "I Love Decants", url: path, title: post.title, description: post.description, publishedTime: post.published.toISOString(), modifiedTime: post.updatedAt.toISOString(), images: [cover ? `/api/images/${cover}` : "/opengraph-image"] },
  };
}

/** One question per page: the answer first, a byline and dates (Google's "who and when"), links to the shop. */
export default async function BlogPostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const [t, { lang }, covers, all] = await Promise.all([getT(), getPrefs(), blogCovers(), listPosts()]);
  const cover = covers[post.slug];
  const day = (d: Date) => d.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });
  const edited = isoDay(post.updatedAt) > isoDay(post.published);
  const path = `/blog/${post.slug}`;
  const others = all.filter((p) => p.slug !== post.slug);
  const bn = (l: string) => (l === "bn" ? "bn" : undefined);
  const team = { "@type": "Organization", name: "I Love Decants", url: SITE_URL };
  return (
    <RouteView>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.description,
        url: SITE_URL + path, mainEntityOfPage: SITE_URL + path, inLanguage: post.lang,
        datePublished: post.published.toISOString(), dateModified: post.updatedAt.toISOString(),
        author: team, publisher: team, image: SITE_URL + (cover ? `/api/images/${cover}` : "/opengraph-image"),
      }} />
      <JsonLd data={breadcrumbs(SITE_URL, [["Home", "/"], ["Blog", "/blog"], [post.title, path]])} />
      <section className="section">
        <div className="container blog-post">
          <nav className="breadcrumb" aria-label={t("Breadcrumb")}>
            <Link href="/blog">{t("Blog")}</Link><span aria-hidden="true">/</span><span aria-current="page" lang={bn(post.lang)}>{post.title}</span>
          </nav>
          <article lang={bn(post.lang)}>
            <h1>{post.title}</h1>
            <p className="blog-byline">
              {t("By the")} <Link href="/how-we-work">{t("I Love Decants team")}</Link> · <time dateTime={isoDay(post.published)}>{day(post.published)}</time>
              {edited && <> · {t("Updated")} <time dateTime={isoDay(post.updatedAt)}>{day(post.updatedAt)}</time></>}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cover && <img className="blog-cover" src={`/api/images/${cover}`} alt={post.title} />}
            <div className="blog-body"><PostBody text={post.body} /></div>
          </article>
          <aside className="blog-more" aria-labelledby="moreTitle">
            {others.length > 0 && <><h2 id="moreTitle">{t("More questions")}</h2>
            <ul>{others.map((p) => <li key={p.slug} lang={bn(p.lang)}><Link href={`/blog/${p.slug}`}>{p.title}</Link></li>)}</ul></>}
            <Link className="btn btn-primary" href="/products">{t("Shop perfume decants")}</Link>
          </aside>
        </div>
      </section>
    </RouteView>
  );
}
