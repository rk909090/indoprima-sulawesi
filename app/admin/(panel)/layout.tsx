import { requireUser } from '@/lib/auth';
import { one } from '@/lib/db';
import Shell from '@/components/admin/Shell';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const n = await one<{ n: number }>("SELECT COUNT(*) n FROM leads WHERE status = 'baru'").catch(() => null);
  return <Shell user={{ name: user.name, email: user.email, role: user.role }} newLeads={Number(n?.n || 0)}>{children}</Shell>;
}
