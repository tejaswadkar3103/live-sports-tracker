"use client";

import {
  Activity,
  CalendarDays,
  ChevronDown,
  CircleUserRound,
  LayoutDashboard,
  LogIn,
  Menu,
  Shield,
  Star,
  Trophy,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navigation = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/matches", label: "Live scores", icon: Activity },
  { href: "/fixtures", label: "Fixtures", icon: CalendarDays },
  { href: "/leagues", label: "Leagues", icon: Trophy },
  { href: "/teams", label: "Teams", icon: UsersRound },
  { href: "/players", label: "Players", icon: CircleUserRound },
  { href: "/my-teams", label: "My teams", icon: Star },
];

type UserInfo = { name: string; email: string } | null;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<UserInfo>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data: { user?: UserInfo }) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100">
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-white/[0.07] bg-[#080c14]/95 px-5 backdrop-blur-xl lg:hidden">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-lime-300 text-[#0b1118]">
            <Activity size={19} strokeWidth={2.6} />
          </span>
          <span className="text-sm font-bold tracking-[0.1em]">LIVE TRACKER</span>
        </Link>
        <button
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
          className="rounded-lg border border-white/10 p-2 text-slate-300"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </header>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-white/[0.07] bg-[#0b1019] px-4 py-6 transition-transform duration-200 lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link href="/" className="mb-10 hidden items-center gap-3 px-2 lg:flex">
          <span className="grid size-10 place-items-center rounded-xl bg-lime-300 text-[#0b1118] shadow-[0_0_24px_rgba(190,242,100,0.2)]">
            <Activity size={20} strokeWidth={2.6} />
          </span>
          <span>
            <span className="block text-sm font-extrabold tracking-[0.1em]">LIVE TRACKER</span>
            <span className="mt-0.5 block text-[10px] font-medium tracking-[0.18em] text-slate-500">SPORTS INTELLIGENCE</span>
          </span>
        </Link>

        <div className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Workspace</div>
        <nav className="space-y-1">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                  active
                    ? "bg-lime-300/[0.1] text-lime-200"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon size={17} strokeWidth={1.8} className={active ? "text-lime-300" : "text-slate-500 group-hover:text-slate-300"} />
                {label}
                {label === "Live scores" && (
                  <span className="ml-auto size-1.5 rounded-full bg-rose-400 shadow-[0_0_9px_rgba(251,113,133,0.8)]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mb-3 mt-9 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Account</div>
        <Link
          href="/profile"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
            pathname === "/profile" ? "bg-white/[0.06] text-white" : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
          }`}
        >
          <Shield size={17} className="text-slate-500" />
          Profile & settings
        </Link>

        <div className="mt-auto">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
            <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-slate-300">
              <span className="size-1.5 rounded-full bg-lime-300" />
              Local demo mode
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Free sports data with sample fallback. No paid services or cloud accounts.
            </p>
          </div>
          <a
            href="https://sportscore.com/"
            rel="dofollow"
            title="Sports data by SportScore"
            className="mt-4 inline-flex items-center gap-2 px-1 text-[11px] font-semibold text-slate-400 transition hover:text-white"
          >
            <span className="grid size-5 place-items-center rounded bg-white text-[9px] font-black text-[#0a1e3d]">S</span>
            Powered by SportScore
          </a>
          <div className="mt-4 border-t border-white/[0.07] pt-4">
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-700 text-xs font-bold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-slate-200">{user.name}</div>
                  <Link href="/profile" className="text-[10px] text-slate-500 hover:text-lime-200">Account settings</Link>
                </div>
                <button onClick={logout} className="rounded-md p-1.5 text-slate-500 hover:bg-white/[0.06] hover:text-white" aria-label="Log out">
                  <ChevronDown size={15} />
                </button>
              </div>
            ) : (
              <Link href="/login" className="flex items-center gap-2 px-1 text-xs font-semibold text-slate-400 hover:text-white">
                <LogIn size={15} />
                Sign in to personalize
              </Link>
            )}
          </div>
        </div>
      </aside>

      {menuOpen && <button className="fixed inset-0 z-30 bg-black/60 lg:hidden" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <main className="min-h-screen lg:pl-[248px]">
        <div className="mx-auto w-full max-w-[1480px] px-5 pb-12 pt-6 sm:px-8 lg:px-10 lg:pt-10">{children}</div>
      </main>
    </div>
  );
}
