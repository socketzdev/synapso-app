import AuthGuard from "@/features/auth/components/auth-guard";
import { WorkspaceGuard } from "@/features/auth/components/workspace-guard";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { MemberProvider } from "@/features/members/components/member-provider";
import { ShortcutsProvider } from "@/components/ShortcutsProvider";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthGuard>
      <WorkspaceGuard>
        <MemberProvider>
          <ShortcutsProvider>
            <DashboardSidebar>{children}</DashboardSidebar>
          </ShortcutsProvider>
        </MemberProvider>
      </WorkspaceGuard>
    </AuthGuard>
  );
};

export default Layout;
