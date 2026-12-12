"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "@/components/providers/PrefsProvider";
import { useCatalog } from "@/hooks/useServices";
import { ProductCard } from "@/components/ui/ProductCard";
import { NO_ANSWERS, commonNotes, findScents, type Answers } from "@/lib/finder";
import { money } from "@/lib/format";

type Key = keyof Answers;
interface Step { key: Key; title: string; hint?: string; options: [string, string][]; max?: number; skip?: boolean }
const PAGE = 4;

/** "Find Your Scent": one question at a time, then the best-matching perfumes. Built only on fields the admin already fills in. */
export function ScentFinder() {
  const t = useT();
  const { products, categories } = useCatalog();
  const [a, setA] = useState<Answers>(NO_ANSWERS);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const [far, setFar] = useState(0); // furthest step answered: only those show a chosen answer
  const heading = useRef<HTMLHeadingElement>(null);

  const steps = useMemo<Step[]>(() => {
    const families = categories.filter((c) => products.some((p) => p.family.toLowerCase() === c.toLowerCase()));
    const notes = commonNotes(products).map((n): [string, string] => [n, n]);
    const s: (Step | false)[] = [
      products.some((p) => p.audience) && { key: "audience", title: "Who is it for?", options: [["Women", "Her (feminine scents)"], ["Men", "Him (masculine scents)"], ["", "Doesn’t matter"]] },
      { key: "families", title: "Which smells do you like?", hint: "Pick up to 2.", max: 2, skip: true, options: families.map((f) => [f, f]) },
      notes.length > 0 && { key: "loves", title: "Any notes you love?", hint: "Pick up to 3, or skip.", max: 3, skip: true, options: notes },
      notes.length > 0 && { key: "avoids", title: "Anything you don’t like?", hint: "We’ll leave these out.", max: 3, skip: true, options: notes },
      { key: "weather", title: "Which weather?", options: [["hot", "Hot days (summer)"], ["cool", "Cool days (winter)"], ["", "All year"]] },
      products.some((p) => p.lasting) && { key: "lasting", title: "How long should it last?", options: [["short", "A few hours"], ["day", "Most of the day"], ["long", "All day and night"], ["", "Doesn’t matter"]] },
      products.length > 1 && { key: "like", title: "Already love one of ours?", hint: "Pick it and we’ll find ones that smell similar.", skip: true, options: products.map((p) => [String(p.id), p.name]) },
      { key: "budget", title: "Your budget for the smallest decant?", options: [["300", `${t("Up to")} ${money(300)}`], ["600", `${t("Up to")} ${money(600)}`], ["1000", `${t("Up to")} ${money(1000)}`], ["0", "Any budget"]] },
    ];
    return s.filter((x): x is Step => !!x);
  }, [products, categories, t]);

  const done = i >= steps.length;
  const step = steps[i];
  const result = useMemo(() => (done ? findScents(products, a) : null), [done, products, a]);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) heading.current?.focus(); moved.current = true; }, [i]); // focus follows the question, but not on page load

  if (!products.length) return <p className="catalog-count container">{t("Loading the scent shelf…")}</p>;

  const next = () => { setI((n) => n + 1); setFar((f) => Math.max(f, i + 1)); setShown(0); };
  const pick = (key: Key, v: string) => { setA((x) => ({ ...x, [key]: key === "budget" ? Number(v) : v })); next(); };
  const toggle = (key: "families" | "loves" | "avoids", v: string) =>
    setA((x) => ({ ...x, [key]: x[key].includes(v) ? x[key].filter((y) => y !== v) : [...x[key], v] }));
  const restart = () => { setA(NO_ANSWERS); setI(0); setFar(0); setShown(0); };

  if (done && result) {
    const page = result.picks.slice(shown, shown + PAGE);
    return (
      <div className="container finder">
        <h2 className="finder-title" tabIndex={-1} ref={heading}>{t(result.exact ? "Made for you." : "Nothing matched everything, so here are the closest.")}</h2>
        <div className="product-grid">
          {page.map(({ product, reasons }) => (
            <div className="finder-pick" key={product.id}>
              <p className="finder-why">{reasons.length > 0 ? `${t("Matches")}: ${reasons.map((r) => (r.startsWith("Like ") ? t("like {name}", { name: r.slice(5) }) : t(r))).join(" · ")}` : "\u00a0"}</p>{/* kept when empty so cards line up */}
              <ProductCard product={product} />
            </div>
          ))}
        </div>
        <div className="finder-actions">
          {result.picks.length > PAGE && <button className="btn btn-secondary" type="button" onClick={() => setShown((s) => (s + PAGE < result.picks.length ? s + PAGE : 0))}>{t("Show different ones")} ↻</button>}
          <button className="btn btn-secondary" type="button" onClick={restart}>{t("Start again")}</button>
          <Link className="btn btn-primary" href="/products">{t("Browse all perfumes")}</Link>
        </div>
        <p className="finder-hint">{t("Still unsure?")} <Link href="/contact">{t("Message us and we’ll help you choose.")}</Link></p>
      </div>
    );
  }

  const multi = step.max !== undefined;
  const chosen = multi ? (a[step.key] as string[]) : [];
  return (
    <div className="container finder">
      <fieldset className="finder-step">
        <legend className="sr-only">{t(step.title)}</legend>
        <p className="eyebrow" aria-live="polite">{t("{n} of {total}", { n: i + 1, total: steps.length })}</p>
        <h2 className="finder-title" tabIndex={-1} ref={heading}>{t(step.title)}</h2>
        {step.hint && <p className="finder-hint">{t(step.hint)}</p>}
        {step.key === "like" ? (
          <select className="soft-select" value={a.like ?? ""} aria-label={t(step.title)} onChange={(e) => setA((x) => ({ ...x, like: e.target.value ? Number(e.target.value) : null }))}>
            <option value="">{t("Choose a perfume")}</option>
            {step.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ) : (
          <div className="filter-options">
            {step.options.map(([v, l]) => multi ? (
              <label className="filter-chip" key={v}>
                <input type="checkbox" checked={chosen.includes(v)} disabled={!chosen.includes(v) && chosen.length >= step.max!} onChange={() => toggle(step.key as "families" | "loves" | "avoids", v)} />
                <span>{t(l)}</span>
              </label>
            ) : (
              <label className="filter-chip" key={v}>
                <input type="radio" name={step.key} checked={i < far && String(a[step.key] ?? "") === v} onChange={() => pick(step.key, v)} onClick={() => i < far && String(a[step.key] ?? "") === v && next()} />
                <span>{t(l)}</span>
              </label>
            ))}
          </div>
        )}
        <div className="finder-actions">
          {i > 0 && <button className="btn btn-secondary" type="button" onClick={() => setI(i - 1)}>{t("Back")}</button>}
          {(multi || step.key === "like") && (
            <button className="btn btn-primary" type="button" onClick={next}>
              {t((multi ? chosen.length : a.like !== null) ? "Next" : "Skip")}
            </button>
          )}
        </div>
      </fieldset>
    </div>
  );
}
