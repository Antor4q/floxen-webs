"use client";

import type { LucideIcon } from "lucide-react";

/* color gula ekjaygay, jate prottek page e class repeat na hoy */
const VARIANTS = {
  green: {
    color: "from-green-500/20 to-green-600/10",
    iconColor: "text-green-400",
    border: "border-green-500/20",
  },
  blue: {
    color: "from-blue-500/20 to-blue-600/10",
    iconColor: "text-blue-400",
    border: "border-blue-500/20",
  },
  violet: {
    color: "from-violet-500/20 to-violet-600/10",
    iconColor: "text-violet-400",
    border: "border-violet-500/20",
  },
  amber: {
    color: "from-amber-500/20 to-orange-600/10",
    iconColor: "text-amber-400",
    border: "border-amber-500/20",
  },
  pink: {
    color: "from-pink-500/20 to-pink-600/10",
    iconColor: "text-pink-400",
    border: "border-pink-500/20",
  },
};

export interface StatItem {
  title: string;
  value: string | number;
  icon: LucideIcon;
  variant: keyof typeof VARIANTS;
  growth?: string; // na dile niche kichu dekhabe na
}

export default function StatsCards({
  stats,
  isLoading = false,
}: {
  stats: StatItem[];
  isLoading?: boolean;
}) {
  return (
    <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
      {stats?.map((item) => {
        const Icon = item.icon;
        const style = VARIANTS[item.variant];

        return (
          <div
            key={item.title}
            className={`group relative overflow-hidden rounded-2xl border ${style.border} bg-[#0b0f1d]/90 p-5`}
          >
            {/* Glow */}
            <div
              className={`absolute inset-0 bg-linear-to-br ${style.color} opacity-60 blur-3xl`}
            />

            <div className="relative z-10 flex h-full flex-col justify-between">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-linear-to-br ${style.color}`}
                >
                  <Icon className={`h-5 w-5 ${style.iconColor}`} />
                </div>

                <div>
                  <p className="text-xs text-zinc-500">{item.title}</p>
                  {isLoading ? (
                    <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-white/10" />
                  ) : (
                    <h3 className="mt-1 text-3xl font-bold tracking-tight text-white">
                      {item.value}
                    </h3>
                  )}
                </div>
              </div>

              {item.growth && (
                <div className="mt-6 flex items-center gap-2 text-sm">
                  <span className="text-green-400">↑ {item.growth}</span>
                  <span className="text-zinc-500">vs last 30 days</span>
                </div>
              )}
            </div>

            {/* Border Glow */}
            <div className="pointer-events-none absolute inset-0 rounded-2xl border border-white/5" />
          </div>
        );
      })}
    </section>
  );
}