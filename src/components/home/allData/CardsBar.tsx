"use client";

import { useEffect, useRef, useState } from "react";
import {
  useGetPublicDesignsQuery,
  type DesignCategory,
} from "@/src/redux/design/designApi";
import ExpCard from "../../explore/ExpCard";

const LIMIT = 12;

const gridCls =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

type Props = {
  category: DesignCategory | "";
  sort: string;
};

const CardsBar = ({ category, sort }: Props) => {
  // parent key bodlale ei component remount hoy, tai page abar 1 theke shuru
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, refetch } =
    useGetPublicDesignsQuery({ category, sort, page, limit: LIMIT });

  const designs = data?.data ?? [];
  const hasMore = data?.meta ? data.meta.page < data.meta.totalPage : false;

  /* Scroll reveal: sentinel dekha gele porer page load hobe */
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    // error hole auto retry hobe na, na hole infinite loop hoye jabe
    if (!el || !hasMore || isFetching || isError) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setPage((p) => p + 1);
      },
      { rootMargin: "400px" } // niche pouchanor age-i load shuru
    );

    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, isFetching, isError]);

  /* Prothom load */
  if (isLoading) {
    return (
      <div className={gridCls}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-[400px] animate-pulse rounded-3xl border border-zinc-800 bg-[#0a0a0a]"
          />
        ))}
      </div>
    );
  }

  /* Prothom load-i fail */
  if (isError && designs.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="text-sm text-red-400">
          Design load korte problem hoyeche.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-xl border border-white/10 px-5 py-2 text-sm text-white transition hover:bg-white/[0.06]"
        >
          Abar try koro
        </button>
      </div>
    );
  }

  if (designs.length === 0) {
    return (
      <p className="py-24 text-center text-sm text-zinc-500">
        Ei category-te ekhono kono design nei.
      </p>
    );
  }

  return (
    <div className="h-full w-full">
      <div className={gridCls}>
        {designs.map((design, i) => (
          <ExpCard
            key={design._id}
            project={design}
            index={i % LIMIT} // ek batch-er moddhe stagger
          />
        ))}
      </div>

      {hasMore && <div ref={sentinelRef} className="h-10" />}

      {isFetching && (
        <p className="py-8 text-center text-sm text-zinc-500">
          Loading more...
        </p>
      )}

      {/* Porer page load-e error */}
      {isError && designs.length > 0 && (
        <div className="py-8 text-center">
          <p className="text-sm text-red-400">Aro design load hoyni.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-xl border border-white/10 px-5 py-2 text-sm text-white transition hover:bg-white/[0.06]"
          >
            Abar try koro
          </button>
        </div>
      )}

      {!hasMore && !isFetching && (
        <p className="py-8 text-center text-sm text-zinc-600">
          Shob design dekha hoye geche
        </p>
      )}
    </div>
  );
};

export default CardsBar;