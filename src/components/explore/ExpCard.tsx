"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { Crown } from "lucide-react";
import type { IDesign } from "@/src/redux/design/designApi";

interface ExpCardProps {
  project: IDesign;
  index?: number; // reveal stagger-er jonno
}

/* Plan tag: Free ar Paid alada style */
const PlanTag = ({ isFree }: { isFree: boolean }) =>
  isFree ? (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
      Free
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">
      <Crown size={12} />
      Paid
    </span>
  );

const ExpCard = ({ project, index = 0 }: ExpCardProps) => {
  /* Video sudhu screen-e thakle cholbe. 12+ video ek sathe chalale page slow hoy */
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // Reveal animation alada wrapper-e, karon inner div-er hover:-translate-y
    // framer-motion-er transform-er sathe conflict korbe
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: "easeOut" }}
    >
      <div className="cursor-pointer overflow-hidden rounded-2xl border border-zinc-800 bg-[#0a0a0a] p-2 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-600">
        {/* Video: object-contain + 16/9, tai kono jayga cut hobe na */}
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
          <video
            ref={videoRef}
            src={project.previewVideo.url}
            poster={project.thumbnail.url}
            loop
            muted
            playsInline
            preload="metadata"
            className="h-full w-full object-contain"
          />
        </div>

        {/* Title + plan */}
        <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-3">
          <h3 className="line-clamp-1 text-base font-semibold text-white">
            {project.title}
          </h3>

          <PlanTag isFree={project.isFree} />
        </div>
      </div>
    </motion.div>
  );
};

export default ExpCard;