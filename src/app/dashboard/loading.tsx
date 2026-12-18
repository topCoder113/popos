export default function DashboardLoading() {
  return (
    <div
      aria-label="Loading dashboard"
      className="animate-pulse space-y-6"
      role="status"
    >
      <div>
        <div className="h-3 w-28 rounded bg-white/[0.06]" />
        <div className="mt-4 h-9 w-72 max-w-full rounded bg-white/[0.08]" />
        <div className="mt-3 h-4 w-96 max-w-full rounded bg-white/[0.05]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-32 rounded-xl border border-white/[0.07] bg-white/[0.03]" />
        <div className="h-32 rounded-xl border border-white/[0.07] bg-white/[0.03]" />
      </div>
      <div className="h-64 rounded-xl border border-white/[0.07] bg-white/[0.03]" />
    </div>
  );
}
