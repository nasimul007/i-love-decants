import type { Metadata } from "next";
import { PageHero, RouteView } from "@/components/ui/PageHero";
import { ScentFinder } from "@/components/finder/ScentFinder";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Find Your Scent: a quick perfume finder — I Love Decants"), description: t("Answer a few short questions about the smells you like, the weather and your budget, and we will pick the perfume decants that suit you."), alternates: { canonical: "/find-your-scent" } };
}

export default async function FindYourScentPage() {
  const t = await getT();
  return (
    <RouteView>
      <PageHero
        eyebrow={t("Find Your Scent")}
        title={t("Not sure what to pick?")}
        lead={t("Answer a few short questions and we will match you with perfumes from our shelf.")}
        noteTitle={t("Under a minute.")}
        note={t("Skip any question you are unsure about.")}
        orb="rgba(243,226,232,.8)"
        compact
      />
      <section className="section">
        <ScentFinder />
      </section>
    </RouteView>
  );
}
