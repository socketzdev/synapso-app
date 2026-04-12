import AuthGuard from "@/features/auth/components/auth-guard";
import { WorkspaceGuard } from "@/features/auth/components/workspace-guard";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { MemberProvider } from "@/features/members/components/member-provider";
import { ShortcutsProvider } from "@/components/ShortcutsProvider";
import { SyncUpProvider } from "@/features/syncup/context/syncup-context";
import { SyncUpRoom } from "@/features/syncup/components/syncup-room";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthGuard>
      <WorkspaceGuard>
        <MemberProvider>
          <SyncUpProvider>
            <ShortcutsProvider>
              <DashboardSidebar>{children}</DashboardSidebar>
              <SyncUpRoom />
            </ShortcutsProvider>
          </SyncUpProvider>
        </MemberProvider>
      </WorkspaceGuard>
    </AuthGuard>
  );
};

export default Layout;
