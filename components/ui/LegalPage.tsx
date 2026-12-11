import type { Metadata } from "next";
import { PageHero, RouteView } from "@/components/ui/PageHero";
import { db } from "@/lib/db";
import { LEGAL, fromText, type LegalKey, type Section } from "@/lib/legal";
import { dateLocale } from "@/lib/i18n";
import { getPrefs, getT } from "@/lib/i18n/server";

/** The staff-edited version if one is saved (shown as typed), else null (built-in text, translated). */
const edited = (key: LegalKey) => db.sitePage.findUnique({ where: { key } }).catch(() => null);

export async function legalMetadata(key: LegalKey, description: string): Promise<Metadata> {
  const [t, row] = await Promise.all([getT(), edited(key)]);
  return { title: `${row ? row.title : t(LEGAL[key].label)} — I Love Decants`, description: t(description), alternates: { canonical: `/${key}` } };
}

/** Privacy Policy and Terms: a short hero, then headed sections in the blog's reading width. */
export async function LegalPage({ page }: { page: LegalKey }) {
  const [t, { lang }, row] = await Promise.all([getT(), getPrefs(), edited(page)]);
  const d = LEGAL[page];
  const as = row ? (s: string) => s : t; // edited text is shown exactly as typed
  const sections: Section[] = row ? fromText(row.body) : d.sections;
  const updated = row ? row.updatedAt.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" }) : t(d.updated);
  return (
    <RouteView>
      <PageHero eyebrow={t(d.eyebrow)} title={row ? row.title : t(d.title)} lead={row ? row.lead : t(d.lead)} noteTitle={t("Questions?")} note={t("Message us on WhatsApp or call us. We answer every message.")} orb="rgba(238,234,243,.85)" compact />
      <section className="section">
        <div className="container blog-post">
          <p className="blog-byline">{t("Last updated: {date}", { date: updated })}</p>
          <div className="blog-body">
            {sections.map(([h, ps, slots], i) => (
              <section key={i}>
                {h && <h2>{as(h)}</h2>}
                {ps.map((p, j) => <p key={j}>{row ? p : t(p, slots)}</p>)}
              </section>
            ))}
          </div>
        </div>
      </section>
    </RouteView>
  );
}
