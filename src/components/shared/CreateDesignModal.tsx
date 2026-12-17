/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { FileArchive, Film, ImageIcon, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import type { AppDispatch, RootState } from "@/src/redux/store";
import {
  CATEGORY_LABELS,
  DesignCategory,
  DesignStatus,
  useCreateDesignMutation,
  useUpdateDesignMutation,
  type IDesign,
} from "@/src/redux/design/designApi";
import {
  closeCreateModal,
  closeEditModal,
} from "@/src/redux/design/designSlice";

/* Backend multer + zod config er sathe match */
const MAX_SIZE = 200 * 1024 * 1024;
const ALLOWED = {
  thumbnail: ["image/jpeg", "image/png", "image/webp"],
  previewVideo: ["video/mp4", "video/webm"],
  sourceFile: ["application/zip", "application/x-zip-compressed"],
} as const;

const LIMITS = {
  title: { min: 3, max: 100 },
  description: { min: 10, max: 500 },
  prompt: { min: 20, max: 20000 },
  listItems: 10,
  listItemLength: 30,
};

type FileField = keyof typeof ALLOWED;

const initialForm = {
  title: "",
  description: "",
  category: DesignCategory.TEMPLATE,
  prompt: "",
  tags: "",
  technologies: "",
  isFree: false,
  status: DesignStatus.DRAFT,
};

const initialFiles: Record<FileField, File | null> = {
  thumbnail: null,
  previewVideo: null,
  sourceFile: null,
};

const toArray = (value: string) =>
  value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

const inputCls =
  "w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition-all duration-300 focus:border-[#8762F5]/50 focus:ring-4 focus:ring-[#8762F5]/10";

/* Hydration-safe "client e achi kina" check */
const subscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

/* Backend er error response theke readable message ber kore */
const extractError = (err: any): string => {
  const data = err?.data;
  const list = data?.errorSources ?? data?.issues ?? data?.errors;

  if (Array.isArray(list) && list.length > 0) {
    return list
      .map((i: any) => {
        const path = Array.isArray(i.path) ? i.path.join(".") : i.path;
        return path ? `${path}: ${i.message}` : i.message;
      })
      .join(" | ");
  }
  return data?.message || "Kichu ekta vul hoyeche, abar try koro";
};

/* ================= Wrapper ================= */
export default function CreatePromptModal() {
  const { createModalOpen, editingDesign } = useSelector(
    (s: RootState) => s.design
  );
  const mounted = useIsClient();

  if (!mounted || (!createModalOpen && !editingDesign)) return null;

  // key thakay create/edit er state mix hobe na
  return (
    <DesignForm key={editingDesign?._id ?? "new"} design={editingDesign} />
  );
}

/* ================= Form ================= */
function DesignForm({ design }: { design: IDesign | null }) {
  const isEdit = Boolean(design);
  const dispatch = useDispatch<AppDispatch>();
  const [createDesign, { isLoading: creating }] = useCreateDesignMutation();
  const [updateDesign, { isLoading: updating }] = useUpdateDesignMutation();
  const isLoading = creating || updating;

  const [form, setForm] = useState(() =>
    design
      ? {
          title: design.title,
          description: design.description ?? "",
          category: design.category,
          prompt: design.prompt ?? "",
          tags: design.tags?.join(", ") ?? "",
          technologies: design.technologies?.join(", ") ?? "",
          isFree: design.isFree,
          status: design.status,
        }
      : initialForm
  );
  const [files, setFiles] = useState(initialFiles);
  const [thumbPreview, setThumbPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const closeModal = useCallback(() => {
    dispatch(isEdit ? closeEditModal() : closeCreateModal());
  }, [dispatch, isEdit]);

  const handleClose = useCallback(() => {
    if (isLoading) return; // upload cholar somoy close hobe na
    closeModal();
  }, [isLoading, closeModal]);

  /* Esc diye close + body scroll lock */
  useEffect(() => {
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
  }, [handleClose]);

  /* Object URL cleanup */
  useEffect(() => {
    return () => {
      if (thumbPreview) URL.revokeObjectURL(thumbPreview);
    };
  }, [thumbPreview]);

  const setField = <K extends keyof typeof initialForm>(
    key: K,
    value: (typeof initialForm)[K]
  ) => setForm((p) => ({ ...p, [key]: value }));

  const handleFile = (field: FileField, file: File | null) => {
    if (!file) return;
    if (!(ALLOWED[field] as readonly string[]).includes(file.type)) {
      setError(`Invalid file type for ${field}`);
      return;
    }
    if (file.size > MAX_SIZE) {
      setError(`${field} 200MB er beshi hote parbe na`);
      return;
    }
    setError(null);
    setFiles((p) => ({ ...p, [field]: file }));
    if (field === "thumbnail") setThumbPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const title = form.title.trim();
    const description = form.description.trim();
    const prompt = form.prompt.trim();
    const tags = toArray(form.tags);
    const technologies = toArray(form.technologies);

    if (title.length < LIMITS.title.min || title.length > LIMITS.title.max) {
      return setError(
        `Title ${LIMITS.title.min} theke ${LIMITS.title.max} character er moddhe hote hobe`
      );
    }
    if (
      description.length < LIMITS.description.min ||
      description.length > LIMITS.description.max
    ) {
      return setError(
        `Description ${LIMITS.description.min} theke ${LIMITS.description.max} character er moddhe hote hobe`
      );
    }
    // edit e prompt faka rakhle ager prompt-i thakbe
    if (
      (!isEdit || prompt) &&
      (prompt.length < LIMITS.prompt.min || prompt.length > LIMITS.prompt.max)
    ) {
      return setError(
        `Prompt ${LIMITS.prompt.min} theke ${LIMITS.prompt.max} character er moddhe hote hobe`
      );
    }
    if (
      tags.length > LIMITS.listItems ||
      technologies.length > LIMITS.listItems
    ) {
      return setError(
        `Tags ba technologies ${LIMITS.listItems} tar beshi hobe na`
      );
    }
    if (
      [...tags, ...technologies].some((t) => t.length > LIMITS.listItemLength)
    ) {
      return setError(
        `Prottek tag/technology ${LIMITS.listItemLength} character er moddhe hote hobe`
      );
    }
    // file required sudhu create e
    if (
      !isEdit &&
      (!files.thumbnail || !files.previewVideo || !files.sourceFile)
    ) {
      return setError(
        "Thumbnail, preview video ar source file (zip) tinta-i lagbe"
      );
    }

    const data = {
      title,
      description,
      category: form.category,
      prompt: prompt || undefined,
      tags,
      technologies,
      isFree: form.isFree,
      status: form.status,
    };

    const formData = new FormData();
    formData.append("data", JSON.stringify(data));
    Object.entries(files).forEach(([key, file]) => {
      if (file) formData.append(key, file);
    });

    try {
      const res = design
        ? await updateDesign({ id: design._id, body: formData }).unwrap()
        : await createDesign(formData).unwrap();

      toast.success(
        res?.message || (isEdit ? "Design updated" : "Design created"),
        { description: `"${title}" save hoyeche.` }
      );
      closeModal();
    } catch (err: any) {
      const message = extractError(err);
      setError(message);
      toast.error(isEdit ? "Update fail hoyeche" : "Upload fail hoyeche", {
        description: message,
      });
    }
  };

  /* Portal: header er backdrop-blur fixed positioning bhenge dey, tai body te render */
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Modal */}
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b0b] shadow-[0_30px_100px_rgba(0,0,0,.6)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-7 py-5">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {isEdit ? "Edit Design" : "Create Prompt"}
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              {isEdit
                ? "Ja change korte chao sudhu seta update koro."
                : "Notun design, prompt ar source file upload koro."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto px-7 py-6"
        >
          <Field
            label="Title"
            hint={`${form.title.trim().length}/${LIMITS.title.max}`}
          >
            <input
              className={inputCls}
              placeholder="Cinematic Hero Section"
              maxLength={LIMITS.title.max}
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
            />
          </Field>

          <Field
            label="Description"
            hint={`${form.description.trim().length}/${LIMITS.description.max} (min ${LIMITS.description.min})`}
          >
            <textarea
              rows={3}
              className={inputCls}
              placeholder="Design ta niye choto description..."
              maxLength={LIMITS.description.max}
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category">
              <select
                className={inputCls}
                value={form.category}
                onChange={(e) =>
                  setField("category", e.target.value as DesignCategory)
                }
              >
                {Object.values(DesignCategory).map((c) => (
                  <option key={c} value={c} className="bg-[#0b0b0b]">
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Status">
              <select
                className={inputCls}
                value={form.status}
                onChange={(e) =>
                  setField("status", e.target.value as DesignStatus)
                }
              >
                {Object.values(DesignStatus).map((s) => (
                  <option key={s} value={s} className="bg-[#0b0b0b]">
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field
            label="Prompt"
            hint={`${form.prompt.trim().length} chars (min ${LIMITS.prompt.min})`}
          >
            <textarea
              rows={6}
              className={`${inputCls} font-mono`}
              placeholder={
                isEdit
                  ? "Faka rakhle ager prompt-i thakbe"
                  : "Full AI prompt ekhane paste koro..."
              }
              maxLength={LIMITS.prompt.max}
              value={form.prompt}
              onChange={(e) => setField("prompt", e.target.value)}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Tags (comma diye alada)"
              hint={`${toArray(form.tags).length}/${LIMITS.listItems}`}
            >
              <input
                className={inputCls}
                placeholder="hero, dark, gsap"
                value={form.tags}
                onChange={(e) => setField("tags", e.target.value)}
              />
            </Field>

            <Field
              label="Technologies (comma diye alada)"
              hint={`${toArray(form.technologies).length}/${LIMITS.listItems}`}
            >
              <input
                className={inputCls}
                placeholder="Next.js, GSAP, Tailwind"
                value={form.technologies}
                onChange={(e) => setField("technologies", e.target.value)}
              />
            </Field>
          </div>

          {/* Free toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <div>
              <p className="text-sm font-medium text-white">Free design</p>
              <p className="text-xs text-zinc-500">
                On korle shobai prompt access korte parbe
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.isFree}
              onClick={() => setField("isFree", !form.isFree)}
              className={`relative h-6 w-11 rounded-full transition ${
                form.isFree ? "bg-[#8762F5]" : "bg-white/15"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                  form.isFree ? "left-[22px]" : "left-0.5"
                }`}
              />
            </button>
          </div>

          {/* Files */}
          <div className="grid gap-4 sm:grid-cols-3">
            <FileBox
              label="Thumbnail"
              hint={isEdit ? "Change korte click" : "JPG, PNG, WEBP"}
              accept={ALLOWED.thumbnail.join(",")}
              icon={<ImageIcon size={20} />}
              file={files.thumbnail}
              preview={thumbPreview ?? design?.thumbnail?.url}
              onChange={(f) => handleFile("thumbnail", f)}
            />
            <FileBox
              label="Preview Video"
              hint={isEdit ? "Change korte click" : "MP4, WEBM"}
              accept={ALLOWED.previewVideo.join(",")}
              icon={<Film size={20} />}
              file={files.previewVideo}
              onChange={(f) => handleFile("previewVideo", f)}
            />
            <FileBox
              label="Source File"
              hint={isEdit ? "Change korte click" : "ZIP only"}
              accept={ALLOWED.sourceFile.join(",")}
              icon={<FileArchive size={20} />}
              file={files.sourceFile}
              onChange={(f) => handleFile("sourceFile", f)}
            />
          </div>

          {error && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8762F5] to-[#A77DF3] px-6 py-3 text-sm font-medium text-white shadow-[0_10px_35px_rgba(135,98,245,.25)] transition-all duration-300 hover:shadow-[0_15px_45px_rgba(135,98,245,.45)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading && <Loader2 size={16} className="animate-spin" />}
              {isLoading
                ? "Saving..."
                : isEdit
                  ? "Save Changes"
                  : "Create Prompt"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

/* ---------------- helpers ---------------- */

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-zinc-300">{label}</label>
        {hint && <span className="text-xs text-zinc-600">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function FileBox({
  label,
  hint,
  accept,
  icon,
  file,
  preview,
  onChange,
}: {
  label: string;
  hint: string;
  accept: string;
  icon: React.ReactNode;
  file: File | null;
  preview?: string | null;
  onChange: (file: File | null) => void;
}) {
  return (
    <label className="relative flex h-40 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-3 text-center transition hover:border-[#8762F5]/50 hover:bg-white/[0.05]">
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt={label}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
      )}

      <div className="relative text-[#A77DF3]">{icon}</div>
      <p className="relative text-sm font-medium text-white">{label}</p>
      <p className="relative line-clamp-1 max-w-full text-xs text-zinc-500">
        {file ? file.name : hint}
      </p>
      {file && (
        <p className="relative text-[11px] text-zinc-600">
          {(file.size / 1024 / 1024).toFixed(1)} MB
        </p>
      )}

      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          onChange(e.target.files?.[0] ?? null);
          e.target.value = ""; // same file abar select korle onChange fire korbe
        }}
      />
    </label>
  );
}