import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Flash, Toaster } from '@/components/admin/ui';
import './admin.css';

export const metadata: Metadata = {
  title: { default: 'Dashboard', template: '%s · Dashboard Indoprima' },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm">
      {children}
      <Toaster />
      <Suspense fallback={null}><Flash /></Suspense>
    </div>
  );
}
