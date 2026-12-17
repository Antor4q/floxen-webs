"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { Search, ChevronDown, Pencil, Trash2 } from "lucide-react";
import type { AppDispatch } from "@/src/redux/store";
import {
  CATEGORY_LABELS,
  DesignCategory,
  DesignStatus,
  useGetAllAdminDesignsQuery,
} from "@/src/redux/design/designApi";
import {
  openDeleteModal,
  openEditModal,
} from "@/src/redux/design/designSlice";
import { useDebounce } from "../../hooks/useDebounce";
import DeleteDesignModal from "../../shared/DeleteDesignModal";

const LIMIT = 10;

const SORT_OPTIONS = [
  { label: "Newest First", value: "-createdAt" },
  { label: "Oldest First", value: "createdAt" },
  { label: "Title A-Z", value: "title" },
  { label: "Title Z-A", value: "-title" },
];

const STATUS_STYLES: Record<DesignStatus, { badge: string; dot: string }> = {
  [DesignStatus.PUBLISHED]: {
    badge: "bg-emerald-500/10 text-emerald-400",
    dot: "bg-emerald-400",
  },
  [DesignStatus.DRAFT]: {
    badge: "bg-amber-500/10 text-amber-400",
    dot: "bg-amber-400",
  },
  [DesignStatus.ARCHIVED]: {
    badge: "bg-blue-500/10 text-blue-400",
    dot: "bg-blue-400",
  },
};

const CATEGORY_COLORS: Record<DesignCategory, string> = {
  [DesignCategory.TEMPLATE]: "#8B5CF6",
  [DesignCategory.SCENE_3D]: "#06B6D4",
  [DesignCategory.SHADER]: "#F59E0B",
  [DesignCategory.BACKGROUND]: "#10B981",
};

/* ---------- small select ---------- */
function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { label: string; value: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 cursor-pointer appearance-none rounded-xl border border-[#202838] bg-[#10151D] pl-4 pr-10 text-sm text-[#A7AFBC] outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-[#10151D]">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A7AFBC]"
      />
    </div>
  );
}

/* ---------- pagination helper: [1, 2, 3, "...", 20] ---------- */
function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);

  return pages;
}

export default function InspirationsTable() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [isFree, setIsFree] = useState("");
  const [sort, setSort] = useState("-createdAt");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const debouncedSearch = useDebounce(search, 500);
  const dispatch = useDispatch<AppDispatch>();

  const { data, isLoading, isFetching, isError } = useGetAllAdminDesignsQuery({
    searchTerm: debouncedSearch,
    category: category as DesignCategory | "",
    status: status as DesignStatus | "",
    isFree: isFree as "true" | "false" | "",
    sort,
    page,
    limit: LIMIT,
  });

  const designs = data?.data ?? [];
  const meta = data?.meta;
  const totalPage = meta?.totalPage ?? 1;

  // sesh page er sesh item delete korle ager page e jabe
  if (!isFetching && meta && page > Math.max(totalPage, 1)) {
    setPage(Math.max(totalPage, 1));
  }

  // filter change holei page 1 e fire
  const withReset =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      setPage(1);
      setSelected([]);
    };

  const clearAll = () => {
    setSearch("");
    setCategory("");
    setStatus("");
    setIsFree("");
    setSort("-createdAt");
    setPage(1);
    setSelected([]);
  };

  const pageNumbers = useMemo(
    () => getPageNumbers(page, totalPage),
    [page, totalPage]
  );

  const allChecked =
    designs.length > 0 && designs.every((d) => selected.includes(d._id));

  const toggleAll = () =>
    setSelected(allChecked ? [] : designs.map((d) => d._id));

  const toggleOne = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  return (
    <div className="overflow-hidden rounded-2xl border border-[#1B2230] bg-[#0D1118]">
      {/* ================= Toolbar ================= */}
      <div className="flex flex-wrap items-center gap-3 border-b border-[#1B2230] p-5">
        <div className="relative w-[290px]">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6F7787]"
          />
          <input
            value={search}
            onChange={(e) => withReset(setSearch)(e.target.value)}
            placeholder="Search designs..."
            className="h-10 w-full rounded-xl border border-[#202838] bg-[#10151D] pl-10 pr-4 text-sm text-white outline-none placeholder:text-[#6F7787]"
          />
        </div>

        <FilterSelect
          value={category}
          onChange={withReset(setCategory)}
          options={[
            { label: "All Categories", value: "" },
            ...Object.values(DesignCategory).map((c) => ({
              label: CATEGORY_LABELS[c],
              value: c,
            })),
          ]}
        />

        <FilterSelect
          value={status}
          onChange={withReset(setStatus)}
          options={[
            { label: "All Status", value: "" },
            ...Object.values(DesignStatus).map((s) => ({
              label: s.charAt(0) + s.slice(1).toLowerCase(),
              value: s,
            })),
          ]}
        />

        <FilterSelect
          value={isFree}
          onChange={withReset(setIsFree)}
          options={[
            { label: "Free & Paid", value: "" },
            { label: "Free", value: "true" },
            { label: "Paid", value: "false" },
          ]}
        />

        <FilterSelect
          value={sort}
          onChange={withReset(setSort)}
          options={SORT_OPTIONS}
        />

        {(search || category || status || isFree) && (
          <button
            type="button"
            onClick={clearAll}
            className="h-10 rounded-xl px-3 text-sm text-violet-400 hover:text-violet-300"
          >
            Clear all
          </button>
        )}
      </div>

      {/* ================= Table ================= */}
      <div
        className={`overflow-x-auto ${
          isFetching && !isLoading ? "opacity-60 transition" : ""
        }`}
      >
        <table className="w-full">
          <thead className="border-b border-[#1B2230]">
            <tr className="text-left text-[12px] uppercase tracking-wide text-[#727B8B]">
              <th className="w-12 px-5 py-4">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={toggleAll}
                />
              </th>
              <th className="py-4">Thumbnail</th>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Access</th>
              <th>Created At</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-[#1B2230]">
                  <td colSpan={8} className="px-5 py-5">
                    <div className="h-14 animate-pulse rounded-lg bg-[#10151D]" />
                  </td>
                </tr>
              ))}

            {isError && (
              <tr>
                <td
                  colSpan={8}
                  className="py-16 text-center text-sm text-red-400"
                >
                  Data load korte problem hoyeche. Abar try koro.
                </td>
              </tr>
            )}

            {!isLoading && !isError && designs.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="py-16 text-center text-sm text-[#7F8797]"
                >
                  Kono design pawa jayni.
                </td>
              </tr>
            )}

            {designs.map((item) => (
              <tr
                key={item._id}
                className="border-b border-[#1B2230] last:border-none"
              >
                <td className="px-5 py-5">
                  <input
                    type="checkbox"
                    checked={selected.includes(item._id)}
                    onChange={() => toggleOne(item._id)}
                  />
                </td>

                <td className="py-5">
                  <div className="relative h-14 w-20 overflow-hidden rounded-lg border border-[#242C3B]">
                    <Image
                      src={item.thumbnail.url}
                      alt={item.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                </td>

                <td>
                  <h3 className="font-medium text-white">{item.title}</h3>
                  <p className="mt-1 text-sm text-[#80899B]">/{item.slug}</p>
                </td>

                <td>
                  <div className="flex items-center gap-2 text-sm text-white">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: CATEGORY_COLORS[item.category],
                      }}
                    />
                    {CATEGORY_LABELS[item.category]}
                  </div>
                </td>

                <td>
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
                      STATUS_STYLES[item.status].badge
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        STATUS_STYLES[item.status].dot
                      }`}
                    />
                    {item.status.charAt(0) + item.status.slice(1).toLowerCase()}
                  </span>
                </td>

                <td className="text-sm text-[#D1D7E0]">
                  {item.isFree ? "Free" : "Paid"}
                </td>

                <td className="text-sm text-[#C6CEDA]">
                  {new Date(item.createdAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>

                <td>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      aria-label="Edit design"
                      onClick={() => dispatch(openEditModal(item))}
                      className="text-[#AAB3C2] transition hover:text-white"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete design"
                      onClick={() =>
                        dispatch(
                          openDeleteModal({ id: item._id, title: item.title })
                        )
                      }
                      className="text-red-500 transition hover:text-red-400"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= Footer ================= */}
      <div className="flex items-center justify-between border-t border-[#1B2230] px-5 py-4">
        <span className="text-sm text-[#7F8797]">
          {selected.length} selected
          {meta && <> · {meta.total} total</>}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#202838] bg-[#10151D] text-[#8B93A5] disabled:opacity-40"
          >
            ←
          </button>

          {pageNumbers.map((p, i) =>
            p === "..." ? (
              <span key={`dots-${i}`} className="px-2 text-[#8B93A5]">
                ...
              </span>
            ) : (
              <button
                type="button"
                key={p}
                onClick={() => setPage(p)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm ${
                  p === page
                    ? "bg-violet-600 font-semibold text-white"
                    : "text-[#AEB5C2] hover:bg-[#10151D]"
                }`}
              >
                {p}
              </button>
            )
          )}

          <button
            type="button"
            disabled={page >= totalPage}
            onClick={() => setPage((p) => p + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#202838] bg-[#10151D] text-[#8B93A5] disabled:opacity-40"
          >
            →
          </button>
        </div>
      </div>

      <DeleteDesignModal />
    </div>
  );
}