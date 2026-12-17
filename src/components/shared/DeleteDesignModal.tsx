/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { AppDispatch, RootState } from "@/src/redux/store";
import { useDeleteDesignMutation } from "@/src/redux/design/designApi";
import { closeDeleteModal } from "@/src/redux/design/designSlice";

export default function DeleteDesignModal() {
  const dispatch = useDispatch<AppDispatch>();
  const target = useSelector((s: RootState) => s.design.deleteTarget);
  const [deleteDesign, { isLoading }] = useDeleteDesignMutation();

  const handleClose = useCallback(() => {
    if (!isLoading) dispatch(closeDeleteModal());
  }, [dispatch, isLoading]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [target, handleClose]);

  const handleDelete = async () => {
    if (!target) return;
    try {
      const res = await deleteDesign(target.id).unwrap();
      toast.success(res?.message || "Design deleted");
      dispatch(closeDeleteModal());
    } catch (err: any) {
      toast.error("Delete fail hoyeche", {
        description: err?.data?.message || "Abar try koro",
      });
    }
  };

  // target shudhu click er por set hoy, tai server render e kichu ashbe na
  if (!target) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0b0b0b] p-7 text-center shadow-[0_30px_100px_rgba(0,0,0,.6)]"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
          <Trash2 size={24} />
        </div>

        <h2 id="delete-title" className="mt-5 text-xl font-semibold text-white">
          Delete design?
        </h2>
        <p className="mt-2 break-words text-sm text-zinc-500">
          <span className="text-zinc-300">&quot;{target.title}&quot;</span> delete
          hoye jabe. Ei action undo kora jabe na.
        </p>

        <div className="mt-7 flex gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="flex-1 rounded-2xl border border-white/10 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isLoading}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-600 py-3 text-sm font-medium text-white transition hover:bg-red-500 disabled:opacity-60"
          >
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            {isLoading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}