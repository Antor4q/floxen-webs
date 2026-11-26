"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useGetMyProfileQuery } from "@/src/redux/auth/userApi"; // tomar asol path
import { Role } from "@/src/components/shared/types";

export default function RoleGuard({
  allowed,
  children,
}: {
  allowed: Role[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data, isLoading, isError } = useGetMyProfileQuery();
  const role = data?.data?.role;
  const isAllowed = !!role && allowed.includes(role);

 useEffect(() => {
  if (isLoading) return;
  if (isError || !role) router.replace("/login?expired=1");
  else if (!isAllowed) router.replace("/unauthorized");
}, [isLoading, isError, role, isAllowed, router]);

  if (isLoading || !isAllowed) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#070707]">
        <Loader2 className="animate-spin text-[#8762F5]" size={28} />
      </div>
    );
  }

  return <>{children}</>;
}