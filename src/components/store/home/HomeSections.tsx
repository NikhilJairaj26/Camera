"use client";
import { Fragment, type ReactNode } from "react";
import type { HomeSection } from "@/lib/data/schemas";
import { useAdmin } from "@/lib/store/admin";

/** Renders server-built sections in the order/visibility from data, with live admin overrides. */
export function HomeSections({
  sections,
  nodes,
}: {
  sections: HomeSection[];
  nodes: Partial<Record<HomeSection["type"], ReactNode>>;
}) {
  const edited = useAdmin((s) => s.homeSections);
  const list = (edited ?? sections).filter((s) => s.enabled).sort((a, b) => a.order - b.order);
  return list.map((s) => <Fragment key={s.id}>{nodes[s.type]}</Fragment>);
}
