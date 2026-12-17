"use client";

import { Archive, CheckCircle2, EyeIcon, FileText, Sparkles } from "lucide-react";
import { useGetDesignStatsQuery } from "@/src/redux/design/designApi";
import StatsCards, { type StatItem } from "./StatsCards";

export default function DesignStats() {
  const { data, isLoading, isError } = useGetDesignStatsQuery();
  const s = data?.data;

  const stats: StatItem[] = [
    { title: "Total Designs", value: s?.total ?? 0, icon: Sparkles, variant: "blue" },
    { title: "Published", value: s?.PUBLISHED ?? 0, icon: CheckCircle2, variant: "green" },
    { title: "Draft", value: s?.DRAFT ?? 0, icon: FileText, variant: "amber" },
    { title: "Archived", value: s?.ARCHIVED ?? 0, icon: Archive, variant: "violet" },
    { title: "Total Views", value: s?.totalViews ?? 0, icon: EyeIcon, variant: "pink" },
  ];

  // error hole vul "0" na dekhiye dash dekhabe
  return (
    <StatsCards
      stats={isError ? stats.map((item) => ({ ...item, value: "—" })) : stats}
      isLoading={isLoading}
    />
  );
}