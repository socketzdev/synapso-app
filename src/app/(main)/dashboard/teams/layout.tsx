import type { ReactNode } from "react";
import { TeamsShell } from "./teams-shell";

export default function TeamsLayout({ children }: { children: ReactNode }) {
  return <TeamsShell>{children}</TeamsShell>;
}
