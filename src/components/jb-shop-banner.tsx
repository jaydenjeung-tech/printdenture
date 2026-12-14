"use client";

import Link from "next/link";
import {
  getEquipmentNoticeForCategory,
  getRequiredEquipment,
  type EquipmentKind,
} from "@/lib/equipment-requirements";
import { ORDER_BTN_PRIMARY, ORDER_BTN_BACK } from "@/components/marketing/order-ui";

const SHOP_FAMILY: Record<EquipmentKind, string> = {
  jb_tray: "jb_tray",
  jb_fork: "jb_fork",
};

type Props = {
  productCategory: string;
};

export function JbShopBanner({ productCategory }: Props) {
  const required = getRequiredEquipment(productCategory);
  const kind = required[0];
  const notice = getEquipmentNoticeForCategory(productCategory);

  if (!kind || !notice) return null;

  const shopHref = `/shop?family=${SHOP_FAMILY[kind]}`;

  return (
    <div className="mb-6 border border-amber-200 bg-amber-50 p-4 sm:p-5">
      <p className="text-[14px] font-semibold text-amber-950">The JB Tray is not marked in this practice yet</p>
      <p className="text-[14px] text-amber-900/90 mt-1 leading-relaxed">
        You can keep filling this draft. Payment opens after the tray is confirmed on the dashboard, or order one from the shop.
      </p>
      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <Link href={shopHref} className={ORDER_BTN_PRIMARY}>
          Open the shop
        </Link>
        <Link href="/dashboard" className={`${ORDER_BTN_BACK} h-10`}>
          I already have it
        </Link>
      </div>
    </div>
  );
}
