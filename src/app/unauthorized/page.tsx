import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Unauthorized",
};

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#070707] px-6">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center shadow-[0_30px_100px_rgba(0,0,0,.6)] backdrop-blur-2xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#8762F5]/10 text-[#A77DF3]">
          <ShieldAlert size={30} />
        </div>

        <h1 className="text-2xl font-semibold text-white">Access denied</h1>

        <p className="mt-3 text-sm leading-relaxed text-zinc-500">
          Ei page shudhu Admin ar Super Admin der jonno. Tomar account e ei
          access nai.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="rounded-2xl bg-gradient-to-r from-[#8762F5] to-[#A77DF3] px-6 py-3 text-sm font-medium text-white shadow-[0_10px_35px_rgba(135,98,245,.25)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_15px_45px_rgba(135,98,245,.45)]"
          >
            Home e jao
          </Link>

          <Link
            href="/login"
            className="rounded-2xl border border-white/10 px-6 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
          >
            Onno account e login
          </Link>
        </div>
      </div>
    </main>
  );
}