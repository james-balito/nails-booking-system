import { useEffect, useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/authContext";
import { BreadcrumbProvider, useBreadcrumbLabels } from "../../../context/breadcrumbContext";
import LogoutModal from "../../ui/logout-modal";
import logo from "../../../assets/nobglogo.png";
import {
  CalendarDays, CalendarPlus, ChevronLeft, LayoutDashboard, LogOut, Menu, X,
} from "lucide-react";

const navGroups = [
  {
    label: "Overview",
    items: [{ name: "My Dashboard", href: "/dashboard", icon: <LayoutDashboard /> }],
  },
  {
    label: "Appointments",
    items: [
      { name: "Book a Set", href: "/book", icon: <CalendarPlus /> },
      { name: "My Bookings", href: "/my-bookings", icon: <CalendarDays /> },
    ],
  },
];
const navItems = navGroups.flatMap((g) => g.items);

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]";

interface UserLayoutProps {
  children?: React.ReactNode;
}

function UserLayoutContent({ children }: UserLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const location = useLocation();
  const { profile } = useAuth();
  const labels = useBreadcrumbLabels();

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  // While the drawer is open: Escape closes it, the page behind can't scroll,
  // and it closes itself if the window is resized up to desktop.
  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onResize = () => {
      if (mq.matches) setIsMobileOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onResize);
    };
  }, [isMobileOpen]);

  const isActive = (href: string) =>
    location.pathname === href || location.pathname.startsWith(href + "/");

  const paths = location.pathname.split("/").filter(Boolean);
  const crumbs = paths.map((seg, i) => {
    const href = "/" + paths.slice(0, i + 1).join("/");
    const key = "/" + paths.slice(0, i + 1).map(decodeURIComponent).join("/");
    const decoded = decodeURIComponent(seg);
    return {
      href,
      label:
        labels[key] ??
        navItems.find((n) => n.href === href)?.name ??
        decoded.charAt(0).toUpperCase() + decoded.slice(1),
      hasCustomLabel: key in labels,
    };
  });
  const currentTitle = crumbs[crumbs.length - 1]?.label ?? "Home";

  return (
    <div className="min-h-screen bg-[#111111] text-white font-['Plus_Jakarta_Sans',sans-serif] flex">
      <LogoutModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} />

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Client sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#0A0A0A] transition-all duration-300 lg:translate-x-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${isCollapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        <div className={`flex h-16 items-center border-b border-white/10 ${isCollapsed ? "px-6 justify-between lg:px-0 lg:justify-center" : "px-6 justify-between"}`}>
          <Link to="/" className={isCollapsed ? "lg:hidden" : ""}>
            <img src={logo} alt="Glossx Claw Logo" className="h-11 w-18 object-contain hover:opacity-80" />
          </Link>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
            className={`hidden lg:flex rounded text-gray-400 hover:text-white ${focusRing}`}
          >
            <ChevronLeft aria-hidden="true" className={`h-5 w-5 transition-transform ${isCollapsed ? "rotate-180" : ""}`} />
          </button>
          <button
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close menu"
            className={`lg:hidden rounded text-gray-400 hover:text-white ${focusRing}`}
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Client" className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              {isCollapsed && <div className="mx-2 mb-2 hidden h-px bg-white/10 lg:block" />}
              <div className={`mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 ${isCollapsed ? "lg:hidden" : ""}`}>
                {group.label}
              </div>
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    title={isCollapsed ? item.name : ""}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center rounded-lg px-3 py-2.5 transition-all ${focusRing} ${
                      isCollapsed ? "lg:justify-center gap-3 lg:gap-0" : "gap-3"
                    } ${active ? "bg-white/10 text-white" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}
                  >
                    {item.icon}
                    <span className={`text-sm font-medium ${isCollapsed ? "lg:hidden" : ""}`}>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/10 p-3">
          <button
            onClick={() => setIsLogoutModalOpen(true)}
            title={isCollapsed ? "Log out" : ""}
            className={`flex w-full items-center rounded-lg px-3 py-2 text-red-400 hover:bg-red-500/10 ${focusRing} ${isCollapsed ? "lg:justify-center gap-3 lg:gap-0" : "gap-3"}`}
          >
            <LogOut aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className={`text-sm font-medium ${isCollapsed ? "lg:hidden" : ""}`}>Log out</span>
          </button>
        </div>
      </aside>

      <div className={`flex min-h-screen min-w-0 flex-1 flex-col transition-all duration-300 ${isCollapsed ? "lg:pl-20" : "lg:pl-64"}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#111111]/80 px-4 backdrop-blur-md md:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <button
              onClick={() => setIsMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMobileOpen}
              className={`lg:hidden shrink-0 rounded text-gray-400 hover:text-white ${focusRing}`}
            >
              <Menu aria-hidden="true" />
            </button>

            <p className="truncate text-base font-semibold md:hidden">{currentTitle}</p>

            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-sm text-gray-400 md:flex">
              <Link to="/" className="hover:text-white">Home</Link>
              {crumbs.map((c, i) => {
                const isLast = i === crumbs.length - 1;
                return (
                  <div key={c.href} className="flex min-w-0 items-center gap-2">
                    <span className="text-gray-600" aria-hidden="true">/</span>
                    {isLast || c.hasCustomLabel ? (
                      <span aria-current={isLast ? "page" : undefined} className={`truncate ${isLast ? "font-medium text-white" : "text-gray-300"}`}>
                        {c.label}
                      </span>
                    ) : (
                      <Link to={c.href} className="hover:text-white">{c.label}</Link>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <span className="max-w-[140px] shrink-0 truncate text-sm font-bold sm:max-w-none">
            {profile?.full_name}
          </span>
        </header>

        <main className="w-full min-w-0 flex-1 p-4 md:p-8">
          {children ? children : <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default function UserLayout({ children }: UserLayoutProps) {
  return (
    <BreadcrumbProvider>
      <UserLayoutContent>{children}</UserLayoutContent>
    </BreadcrumbProvider>
  );
}