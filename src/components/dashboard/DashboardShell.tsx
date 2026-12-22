"use client";

import { useState, type ReactNode } from "react";
import {
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import BrandMark from "@/components/BrandMark";

const navigationItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Organizations",
    href: "/dashboard/organizations",
    icon: Building2,
  },
  {
    label: "Memberships",
    href: "/dashboard/memberships",
    icon: Users,
  },
  {
    label: "Account settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

function getInitials(name?: string, email?: string) {
  const source = name || email || "clinIQ";
  const parts = source.trim().split(/\s+/);

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

function Navigation({
  pathname,
  organization,
  onNavigate,
}: {
  pathname: string;
  organization?: {
    id: string;
    name: string;
  };
  onNavigate?: () => void;
}) {
  const documentsHref = organization
    ? `/dashboard/organizations/${encodeURIComponent(organization.id)}/documents`
    : null;
  const documentsActive =
    documentsHref !== null &&
    (pathname === documentsHref ||
      pathname.startsWith(`${documentsHref}/`));

  return (
    <nav aria-label="Dashboard navigation" className="space-y-1">
      {navigationItems.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === item.href
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] ${
              active
                ? "bg-[#4F46E5]/15 text-white"
                : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
            }`}
          >
            <Icon
              size={18}
              aria-hidden="true"
              className={active ? "text-[#67d8f0]" : "text-slate-500"}
            />
            {item.label}
          </Link>
        );
      })}

      {organization && documentsHref && (
        <div className="mt-5 space-y-1 border-t border-white/[0.08] pt-4">
          <p className="px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600">
            Current organization
          </p>
          <p className="truncate px-3 pb-2 pt-1 text-sm font-medium text-slate-300">
            {organization.name}
          </p>
          <Link
            href={documentsHref}
            onClick={onNavigate}
            aria-label={`Documents for ${organization.name}`}
            aria-current={documentsActive ? "page" : undefined}
            className={`flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] ${
              documentsActive
                ? "bg-[#4F46E5]/15 text-white"
                : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
            }`}
          >
            <FileText
              size={18}
              aria-hidden="true"
              className={
                documentsActive ? "text-[#67d8f0]" : "text-slate-500"
              }
            />
            Documents
          </Link>
        </div>
      )}
    </nav>
  );
}

function AccountSection({
  name,
  email,
  compact = false,
}: {
  name?: string;
  email?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`border-t border-white/[0.08] pt-4 ${
        compact ? "mt-4" : "mt-auto"
      }`}
    >
      <div className="flex items-center gap-3 px-2">
        <div
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-[#4F46E5]/20 text-xs font-semibold text-[#67d8f0]"
        >
          {getInitials(name, email)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-100">
            {name || "Account unavailable"}
          </p>
          <p className="truncate text-xs text-slate-500">
            {email || "Email unavailable"}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => void signOut({ redirectTo: "/" })}
        className="mt-4 flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-400 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
      >
        <LogOut size={18} aria-hidden="true" />
        Sign out
      </button>
    </div>
  );
}

export default function DashboardShell({
  children,
  userName,
  userEmail,
  organizations,
}: {
  children: ReactNode;
  userName?: string;
  userEmail?: string;
  organizations: Array<{
    id: string;
    name: string;
  }>;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeOrganization = organizations.find((organization) => {
    const organizationHref = `/dashboard/organizations/${encodeURIComponent(organization.id)}`;
    return (
      pathname === organizationHref ||
      pathname.startsWith(`${organizationHref}/`)
    );
  });

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-white/[0.07] bg-[#0D1320] px-5 py-6 lg:flex">
        <Link href="/" aria-label="clinIQ home" className="px-2">
          <BrandMark variant="dark" />
        </Link>
        <p className="mt-8 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600">
          Dashboard
        </p>
        <div className="mt-3">
          <Navigation
            pathname={pathname}
            organization={activeOrganization}
          />
        </div>
        <AccountSection name={userName} email={userEmail} />
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#0B0F19]/95 px-5 backdrop-blur lg:hidden">
        <Link href="/" aria-label="clinIQ home">
          <BrandMark variant="dark" iconSize={32} wordmarkSize={16} />
        </Link>
        <button
          type="button"
          aria-label="Open dashboard navigation"
          aria-controls="dashboard-mobile-navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
          className="grid size-10 place-items-center rounded-lg border border-white/10 text-slate-200 transition hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </header>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        id="dashboard-mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Dashboard navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(320px,86vw)] flex-col border-r border-white/[0.08] bg-[#0D1320] px-5 py-5 shadow-2xl transition-transform duration-200 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="clinIQ home">
            <BrandMark variant="dark" iconSize={32} wordmarkSize={16} />
          </Link>
          <button
            type="button"
            aria-label="Close dashboard navigation"
            onClick={() => setMobileOpen(false)}
            className="grid size-10 place-items-center rounded-lg text-slate-400 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-8 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600">
          Dashboard
        </p>
        <div className="mt-3">
          <Navigation
            pathname={pathname}
            organization={activeOrganization}
            onNavigate={() => setMobileOpen(false)}
          />
        </div>
        <AccountSection
          name={userName}
          email={userEmail}
          compact
        />
      </aside>

      <main className="min-h-screen lg:pl-72">
        <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
