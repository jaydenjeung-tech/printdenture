import type { SupabaseClient } from "@supabase/supabase-js";
import { guardCategoryFixes } from "@/lib/products/guard-catalog";
import { sharedGuardsToInsert } from "@/lib/products/guard-seeds";
import {
  dentureSeedCategoryFixes,
  dentureSeedsToInsert,
  dentureSeedsToRetire,
  dentureSeedUpdates,
} from "@/lib/products/denture-seed";
import { SHARED_GUARD_SEEDS } from "@/lib/products/guard-seeds";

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

/** Bootstrap catalog: category fixes, retire legacy SKUs, insert missing seed rows. Does not overwrite admin-edited prices. */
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

  for (const { id, seed } of dentureSeedUpdates(rows)) {
    const { error } = await supabase
      .from("products")
      .update({
        category: seed.category,
        description: seed.description,
        price: seed.price,
        turnaround: seed.turnaround,
        accent: seed.accent,
        fields: seed.fields,
        active: seed.active,
        sort_order: seed.sort_order,
        sites: seed.sites,
      })
      .eq("id", id);
    if (error) throw error;
    updated += 1;
  }

  return { inserted: pending.length, updated, retired: retireIds.length };
}
