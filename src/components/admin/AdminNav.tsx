'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, MessageSquare, LogOut, ExternalLink } from 'lucide-react';
import { useAdminPasscode } from './AdminPasscodeContext';
import BrandLogo from '@/components/BrandLogo';

export default function AdminNav() {
  const pathname = usePathname();
  const { signOut } = useAdminPasscode();

  const navItems = [
    { href: '/admin/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/admin/orders/', label: 'Quotes & Orders', icon: Package },
    { href: '/admin/enquiries/', label: 'Enquiries', icon: MessageSquare },
  ];

  return (
    <header className="bg-[#141C18] text-[#F7F6F2] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/admin/" className="shrink-0">
            <BrandLogo variant="dark" compact />
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === '/admin' || pathname === '/admin/'
                : pathname?.startsWith(item.href.replace(/\/$/, ''));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? 'bg-[#A67C52] text-white'
                      : 'text-[#C9C5B9] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="hidden md:inline-flex items-center gap-1 text-xs text-[#C9C5B9] hover:text-white"
          >
            <span>Storefront</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 border border-white/20 hover:border-white/50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#E6E2D8] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
