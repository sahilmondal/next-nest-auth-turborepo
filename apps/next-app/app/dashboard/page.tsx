import { RequireAuth } from "@/features/auth/require-auth"
import { DashboardView } from "@/features/dashboard/dashboard-view"

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardView />
    </RequireAuth>
  )
}
