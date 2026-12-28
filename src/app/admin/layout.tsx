import { AdminPasscodeProvider } from '@/components/admin/AdminPasscodeContext';
import PasscodeGate from '@/components/admin/PasscodeGate';
import AdminNav from '@/components/admin/AdminNav';

export const metadata = {
  title: 'Staff Reply Portal',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminPasscodeProvider>
      <PasscodeGate>
        <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
          <AdminNav />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">{children}</main>
        </div>
      </PasscodeGate>
    </AdminPasscodeProvider>
  );
}
