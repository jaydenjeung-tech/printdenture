import type { SupabaseClient } from "@supabase/supabase-js";
import { guardCategoryFixes } from "@/lib/products/guard-catalog";
import { sharedGuardsToInsert } from "@/lib/products/guard-seeds";
import {
  dentureSeedCategoryFixes,
  dentureSeedsToInsert,
  dentureSeedsToRetire,
} from "@/lib/products/denture-seed";
import { SHARED_GUARD_SEEDS } from "@/lib/products/guard-seeds";
import {
  FULL_DENTURE_NAME,
  LEGACY_FULL_DENTURE_NAME,
  STOREFRONT_LAB_CATEGORIES,
  catalogNeedsStorefrontAlignment,
  printableLabEntryFor,
} from "@/lib/products/printable-lab";
import { getProductSites, productVisibleOnSite } from "@/lib/products/site-catalog";

export type CatalogSyncResult = {
  inserted: number;
  updated: number;
  retired: number;
};

const LEGACY_NIGHT_GUARD_NAMES = [
  "Night Guard",
  "Soft Night Guard",
  "Hard Night Guard",
  "Dual-Laminate Night Guard",
  "Dual Laminate Night Guard",
];

/** One printed night guard. Older soft, hard, and dual-laminate rows are turned off. */
export async function alignPrintedNightGuard(supabase: SupabaseClient): Promise<void> {
  const seed = SHARED_GUARD_SEEDS.find((item) => item.category === "nightguard");
  if (!seed) return;

  const { data, error } = await supabase.from("products").select("id, name");
  if (error) throw error;

  const rows = data ?? [];
  const printed = rows.find((row) => row.name === seed.name);
  const legacy = rows.find((row) => row.name === "Night Guard");

  if (!printed && legacy) {
    const { error: renameError } = await supabase
      .from("products")
      .update({
        category: seed.category,
        name: seed.name,
        description: seed.description,
        price: seed.price,
        turnaround: seed.turnaround,
        accent: seed.accent,
        fields: seed.fields,
        active: true,
        sort_order: seed.sort_order,
        sites: seed.sites,
      })
      .eq("id", legacy.id);
    if (renameError) throw renameError;
  }

  const retireIds = rows
    .filter((row) => LEGACY_NIGHT_GUARD_NAMES.includes(row.name) && row.name !== seed.name)
    .map((row) => row.id);
  if (retireIds.length === 0) return;

  const { error: retireError } = await supabase
    .from("products")
    .update({ active: false })
    .in("id", retireIds);
  if (retireError) throw retireError;
}

/** Restore Printed Night Guard and Sports Guard when those rows are missing. */
export async function ensureSharedGuardProducts(supabase: SupabaseClient): Promise<number> {
  const { data: existing, error: loadError } = await supabase
    .from("products")
    .select("category, name");

  if (loadError) throw loadError;

  const pending = sharedGuardsToInsert(existing ?? []);
  if (pending.length === 0) return 0;

  const { error } = await supabase.from("products").insert(pending);
  if (error) throw error;
  return pending.length;
}

/** Bootstrap catalog: category fixes, retire legacy SKUs, insert missing seed rows. Never overwrites admin edits (name, price, description). */
export async function syncPrintDentureCatalog(
  supabase: SupabaseClient
): Promise<CatalogSyncResult> {
  const { data: existing, error: loadError } = await supabase
    .from("products")
    .select("id, category, name, active");

  if (loadError) throw loadError;

  const rows = existing ?? [];
  let updated = 0;

  const seedCategoryFixes = dentureSeedCategoryFixes(rows);
  const categoryFixes = [
    ...seedCategoryFixes,
    ...guardCategoryFixes(rows).filter((fix) => !seedCategoryFixes.some((f) => f.id === fix.id)),
  ];

  for (const fix of categoryFixes) {
    const { error } = await supabase
      .from("products")
      .update({ category: fix.category })
      .eq("id", fix.id);
    if (error) throw error;
    updated += 1;
  }

  const retireIds = dentureSeedsToRetire(rows);
  if (retireIds.length > 0) {
    const { error } = await supabase
      .from("products")
      .update({ active: false })
      .in("id", retireIds);
    if (error) throw error;
  }

  const pending = dentureSeedsToInsert(rows);
  if (pending.length > 0) {
    const { error } = await supabase.from("products").insert(pending);
    if (error) throw error;
  }

  return { inserted: pending.length, updated, retired: retireIds.length };
}

export type StorefrontAlignResult = {
  aligned: boolean;
  updated: number;
  hidden: number;
};

/**
 * One-time move to the admin catalog as the storefront's source of truth.
 * Runs only while the legacy full denture name is still in the catalog: it writes the
 * values the storefront was showing onto the matching rows, renames the full denture,
 * and takes other lab rows off PrintDenture so the order page lists what admin shows.
 * After it has run, admin edits are never overwritten.
 */
export async function alignStorefrontCatalog(supabase: SupabaseClient): Promise<StorefrontAlignResult> {
  const { data, error } = await supabase
    .from("products")
    .select("id, category, name, active, sites");
  if (error) throw error;

  const rows = data ?? [];
  if (!catalogNeedsStorefrontAlignment(rows)) return { aligned: false, updated: 0, hidden: 0 };

  let updated = 0;
  let hidden = 0;
  const hasNewFullDenture = rows.some((row) => row.name === FULL_DENTURE_NAME);

  for (const row of rows) {
    const onPrintDenture = productVisibleOnSite(row, "printdenture");
    const entry = printableLabEntryFor(row);

    if (entry) {
      if (row.name === LEGACY_FULL_DENTURE_NAME && hasNewFullDenture) {
        const { error: retireError } = await supabase
          .from("products")
          .update({ active: false, name: `${LEGACY_FULL_DENTURE_NAME} (retired)` })
          .eq("id", row.id);
        if (retireError) throw retireError;
        hidden += 1;
        continue;
      }
      // The night guard row is shared with PrintCrown: keep its name and description, align the price only.
      const patch =
        entry.category === "nightguard"
          ? { category: entry.category, price: entry.price }
          : {
              name: entry.label,
              description: entry.description,
              category: entry.category,
              price: entry.price,
              fields: [...entry.fields],
            };
      const { error: updateError } = await supabase.from("products").update(patch).eq("id", row.id);
      if (updateError) throw updateError;
      updated += 1;
      continue;
    }

    if (!row.active || !onPrintDenture || !STOREFRONT_LAB_CATEGORIES.includes(row.category)) continue;

    // A lab row the storefront never showed: keep it off PrintDenture so nothing new appears.
    const sites = getProductSites(row).filter((site) => site !== "printdenture");
    const patch = sites.length > 0 ? { sites } : { active: false };
    const { error: hideError } = await supabase.from("products").update(patch).eq("id", row.id);
    if (hideError) throw hideError;
    hidden += 1;
  }

  return { aligned: true, updated, hidden };
}
