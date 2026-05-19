import { DashboardView } from "@/components/dashboard/dashboardView"
import { RequireAuth } from "@workspace/ui"

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardView />
    </RequireAuth>
  )
}
