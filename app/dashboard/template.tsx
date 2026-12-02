// template.tsx re-mounts on every navigation, so each dashboard page eases in.
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
