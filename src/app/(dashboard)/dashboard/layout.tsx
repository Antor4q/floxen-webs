import NavbarDash from "@/src/components/dashboard/navigationDash/NavbarDash";
import Sidebar from "@/src/components/dashboard/navigationDash/Sidebar";
import RoleGuard from "@/src/redux/auth/RoleGuard";
import { DASHBOARD_ROLES } from "@/src/components/lib/roles";


interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <RoleGuard allowed={DASHBOARD_ROLES}>
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <NavbarDash />
          {children}
        </div>
      </div>
    </RoleGuard>
  );
};

export default DashboardLayout;