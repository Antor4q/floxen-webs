"use client";

import { useMemo, useState } from "react";
import { Search, Pencil } from "lucide-react";
import {
  useGetAllUsersQuery,
  type IUserQueryParams,
} from "@/src/redux/auth/userApi";
import { useDebounce } from "../../hooks/useDebounce";

const LIMIT = 10;

/* Tab gulo asole filter: Premium holo plan, baki gulo isActive */
const TABS: {
  label: string;
  params: Pick<IUserQueryParams, "isActive" | "plan">;
}[] = [
  { label: "All Users", params: {} },
  { label: "Active", params: { isActive: "ACTIVE" } },
  { label: "Premium", params: { plan: "PREMIUM" } },
  { label: "Inactive", params: { isActive: "INACTIVE" } },
  { label: "Blocked", params: { isActive: "BLOCKED" } },
];

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-400",
  inactive: "bg-yellow-500/15 text-yellow-400",
  blocked: "bg-red-500/15 text-red-400",
};

const capitalize = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/* pagination helper: [1, 2, 3, "...", 20] */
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

export default function UsersTable() {
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading, isFetching, isError } = useGetAllUsersQuery({
    searchTerm: debouncedSearch || undefined,
    ...TABS[tab].params,
    page,
    limit: LIMIT,
  });

  const users = data?.data ?? [];
  const meta = data?.meta;
  const totalPage = meta?.totalPage ?? 1;
console.log("all users", data)
  // sesh page er sesh item soile ager page e jabe
  if (!isFetching && meta && page > Math.max(totalPage, 1)) {
    setPage(Math.max(totalPage, 1));
  }

  const pageNumbers = useMemo(
    () => getPageNumbers(page, totalPage),
    [page, totalPage]
  );

  const from = meta && meta.total > 0 ? (page - 1) * LIMIT + 1 : 0;
  const to = meta ? Math.min(page * LIMIT, meta.total) : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#1A2232] bg-[#0B1018]">
      {/* ================= HEADER ================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#171E2B] p-5">
        <div className="flex items-center gap-8">
          {TABS.map((t, i) => (
            <button
              key={t.label}
              type="button"
              onClick={() => {
                setTab(i);
                setPage(1);
              }}
              className={`pb-3 text-sm transition ${
                tab === i
                  ? "border-b-2 border-[#8B5CF6] font-medium text-[#8B5CF6]"
                  : "text-[#9AA4B2] hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A94A6]"
          />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="h-11 w-[260px] rounded-xl border border-[#202838] bg-[#121826] pl-11 pr-4 text-sm text-white outline-none placeholder:text-[#6F7788]"
          />
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div
        className={`overflow-x-auto ${
          isFetching && !isLoading ? "opacity-60 transition" : ""
        }`}
      >
        <table className="w-full">
          <thead className="border-b border-[#171E2B]">
            <tr className="text-left text-[13px] text-[#8A94A6]">
              <th className="px-5 py-4">User</th>
              <th>Email</th>
              <th>Plan</th>
              <th>Joined Date</th>
              <th>Status</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-[#171E2B]">
                  <td colSpan={6} className="px-5 py-5">
                    <div className="h-12 animate-pulse rounded-lg bg-[#121826]" />
                  </td>
                </tr>
              ))}

            {isError && (
              <tr>
                <td colSpan={6} className="py-16 text-center text-sm text-red-400">
                  Data load korte problem hoyeche. Abar try koro.
                </td>
              </tr>
            )}

            {!isLoading && !isError && users.length === 0 && (
              <tr>
                <td colSpan={6} className="py-16 text-center text-sm text-[#7F8797]">
                  Kono user pawa jayni.
                </td>
              </tr>
            )}

            {users.map((user) => {
              const isPremium = user.plan?.toLowerCase() === "premium";
              const statusKey = user.isActive?.toLowerCase() ?? "";

              return (
                <tr
                  key={user._id ?? user.email}
                  className="border-b border-[#171E2B] last:border-none"
                >
                  {/* USER */}
                  <td className="px-5 py-5">
                    <div className="flex items-center gap-3">
                      {user.picture ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.picture}
                          alt={user.name}
                          className="h-[42px] w-[42px] rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-violet-500/15 text-sm font-semibold text-violet-300">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <h4 className="font-medium text-white">{user.name}</h4>
                        <p className="text-xs text-[#8A94A6]">
                          {capitalize(user.role.replace("_", " "))}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* EMAIL */}
                  <td className="text-sm text-[#C4CBD7]">{user.email}</td>

                  {/* PLAN */}
                  <td>
                    {isPremium ? (
                      <span className="inline-flex items-center gap-2 rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-sm font-medium text-violet-300">
                        <span className="text-xs">👑</span>
                        Premium
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-lg border border-[#232B3B] bg-[#151B26] px-3 py-1.5 text-sm text-[#B8C0CC]">
                        <span>○</span>
                        Free
                      </span>
                    )}
                  </td>

                  {/* JOINED */}
                  <td className="text-sm text-[#C4CBD7]">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "2-digit",
                          year: "numeric",
                        })
                      : "—"}
                  </td>

                  {/* STATUS */}
                  <td>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        STATUS_STYLES[statusKey] ?? "bg-zinc-500/15 text-zinc-400"
                      }`}
                    >
                      {user.isActive ? capitalize(user.isActive) : "—"}
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td>
                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        aria-label="Edit user"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#232B3B] bg-[#121826] transition hover:border-violet-500"
                      >
                        <Pencil size={15} className="text-[#CBD3DF]" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ================= FOOTER ================= */}
      <div className="flex items-center justify-between border-t border-[#171E2B] px-5 py-5">
        <p className="text-sm text-[#8A94A6]">
          {meta
            ? `Showing ${from} to ${to} of ${meta.total.toLocaleString()} users`
            : "Loading..."}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#232B3B] bg-[#121826] text-[#8A94A6] disabled:opacity-40"
          >
            ←
          </button>

          {pageNumbers.map((p, i) =>
            p === "..." ? (
              <span key={`dots-${i}`} className="px-2 text-[#8A94A6]">
                ...
              </span>
            ) : (
              <button
                type="button"
                key={p}
                onClick={() => setPage(p)}
                className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm ${
                  p === page
                    ? "bg-violet-600 font-semibold text-white"
                    : "border border-[#232B3B] bg-[#121826] text-[#8A94A6]"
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
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#232B3B] bg-[#121826] text-[#8A94A6] disabled:opacity-40"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}