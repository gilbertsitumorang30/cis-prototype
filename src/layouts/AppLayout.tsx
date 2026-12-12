import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import cisLogo from "../assets/cis-logo.png";
import cisLogoWhite from "../assets/cis-logo-white.png";
import { clearToken } from "../utils/token.ts";

const iconClass = "h-[17px] w-[17px] shrink-0";

const GridIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </svg>
);

const TankIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M5 21V8a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v13" />
    <path d="M3 21h18M9 8h6M9 12h6M9 16h6" />
  </svg>
);

const HistoryIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const PhotoIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="m21 15-5-5L5 21" />
  </svg>
);

const ReportIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6M9 13h6M9 17h6" />
  </svg>
);

const UsersIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9.5" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const SettingsIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.89a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z" />
  </svg>
);

const ClipboardIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <rect x="8" y="2" width="8" height="4" rx="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M9 12h6M9 16h6" />
  </svg>
);

const ClipboardCheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <rect x="8" y="2" width="8" height="4" rx="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="m9 14 2 2 4-4" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const ReceiptIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z" />
    <path d="M8 7h8M8 11h8M8 15h5" />
  </svg>
);

const WalletIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2" />
    <path d="M21 12h-5a2 2 0 0 0 0 4h5v-4Z" />
  </svg>
);

const BuildingIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <rect x="4" y="2" width="16" height="20" rx="1" />
    <path d="M9 22v-4h6v4" />
    <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01M12 6h.01M12 10h.01M12 14h.01" />
  </svg>
);

const WarehouseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M3 21V9l9-6 9 6v12" />
    <path d="M7 21v-6h10v6M3 21h18" />
  </svg>
);

const UserCheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="m16 11 2 2 4-4" />
  </svg>
);

const TagIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M20.59 13.41 12 22l-9-9V3h10l7.59 7.59a2 2 0 0 1 0 2.82Z" />
    <circle cx="7.5" cy="7.5" r="1.5" />
  </svg>
);

const WrenchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
  </svg>
);

const LayoutIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 9h18M9 21V9" />
  </svg>
);

const ShieldIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
    <path d="m9.5 12 1.8 1.8 3.4-3.4" />
  </svg>
);

const MenuIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-5 w-5"
  >
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const LogoutIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-[18px] w-[18px]"
  >
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5M21 12H9" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-4 w-4"
  >
    <path d="m11 17-5-5 5-5" />
    <path d="m18 17-5-5 5-5" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-4 w-4"
  >
    <path d="m13 17 5-5-5-5" />
    <path d="m6 17 5-5-5-5" />
  </svg>
);

type NavEntry = {
  label: string;
  icon: React.ReactNode;
  to?: string;
};

const navSections: { label: string; items: NavEntry[] }[] = [
  {
    label: "Main",
    items: [{ label: "Dashboard", icon: <GridIcon /> }],
  },
  {
    label: "Operations",
    items: [
      { label: "Job Survey", icon: <ClipboardIcon />, to: "/job-survey" },
      { label: "Review Queue", icon: <ClipboardCheckIcon /> },
      { label: "Survey History", icon: <HistoryIcon /> },
    ],
  },
  {
    label: "Documents",
    items: [
      { label: "Certificates & Reports", icon: <ReportIcon /> },
      { label: "Photo Gallery", icon: <PhotoIcon />, to: "/photo-gallery" },
    ],
  },
  {
    label: "Reports",
    items: [
      { label: "Daily Report", icon: <CalendarIcon /> },
      { label: "Monthly Report", icon: <ReportIcon /> },
      { label: "Customer Summary", icon: <UsersIcon /> },
    ],
  },
  {
    label: "Billing",
    items: [
      { label: "Invoice", icon: <ReceiptIcon /> },
      { label: "Billing Summary", icon: <WalletIcon /> },
    ],
  },
  {
    label: "Master Data",
    items: [
      { label: "Client & Principal", icon: <BuildingIcon /> },
      { label: "Depots & Locations", icon: <WarehouseIcon /> },
      { label: "Equipment & Tanks", icon: <TankIcon /> },
      { label: "Surveyor / Inspector", icon: <UserCheckIcon /> },
      { label: "Services & Rates", icon: <TagIcon /> },
      { label: "Damage & Repair Codes", icon: <WrenchIcon /> },
      { label: "Document Templates", icon: <LayoutIcon /> },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Users", icon: <UsersIcon /> },
      { label: "Roles & Permissions", icon: <ShieldIcon /> },
      { label: "Company Settings", icon: <SettingsIcon /> },
      { label: "Audit Log", icon: <HistoryIcon /> },
    ],
  },
];

const itemBase =
  "relative flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-xs font-medium transition-colors";

const Sidebar = ({
  open,
  collapsed,
  onClose,
  onToggle,
}: {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggle: () => void;
}) => (
  <aside
    id="app-sidebar"
    className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-line/10 bg-page transition-[transform,visibility,width] duration-200 lg:translate-x-0 lg:visible ${
      collapsed ? "lg:w-[80px]" : "lg:w-[264px]"
    } ${open ? "translate-x-0 visible" : "-translate-x-full invisible"}`}
  >
    <div
      className={`flex h-16 items-center gap-3 border-b border-line/10 bg-page px-6 ${
        collapsed ? "lg:justify-center lg:px-0" : ""
      }`}
    >
      <img
        src={cisLogo}
        alt="CIS"
        className="h-auto w-11 shrink-0 dark:hidden"
      />
      <img
        src={cisLogoWhite}
        alt="CIS"
        className="hidden h-auto w-11 shrink-0 dark:block"
      />
      <span
        className={`text-[0.78rem] font-semibold leading-[1.35] text-ink ${
          collapsed ? "lg:hidden" : ""
        }`}
      >
        Container
        <br />
        Inspection System
      </span>
    </div>

    <nav
      aria-label="Main navigation"
      className="flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {navSections.map((section, sectionIndex) => (
        <div
          key={section.label}
          className={sectionIndex > 0 ? "pt-3" : ""}
        >
          <p
            className={`px-3 pb-1.5 text-[0.6875rem] font-medium text-ink-muted ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            {section.label}
          </p>

          <div className="space-y-0.5">
            {section.items.map((item) =>
              item.to ? (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end
                  onClick={onClose}
                  aria-label={item.label}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `${itemBase} ${
                      collapsed ? "lg:justify-center lg:gap-0 lg:px-0" : ""
                    } ${
                      isActive
                        ? "bg-surface text-ink dark:bg-surface dark:text-ink"
                        : "text-ink-muted hover:bg-surface/60 hover:text-ink"
                    }`
                  }
                >
                  {() => (
                    <>
                      {item.icon}
                      <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  disabled
                  aria-label={item.label}
                  title={`${item.label} — coming soon`}
                  className={`${itemBase} cursor-not-allowed text-ink-muted/55 ${
                    collapsed ? "lg:justify-center lg:gap-0 lg:px-0" : ""
                  }`}
                >
                  {item.icon}
                  <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>
                    {item.label}
                  </span>
                </button>
              ),
            )}
          </div>
        </div>
      ))}
    </nav>

    <div
      className={`border-t border-line/10 px-6 py-4 ${
        collapsed ? "lg:hidden" : ""
      }`}
    >
      <p className="flex items-center gap-2 text-[0.65rem] font-medium text-ink-muted/70">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-accent"
        />
        CIS Web · Prototype
      </p>
    </div>

    <button
      type="button"
      onClick={onToggle}
      aria-controls="app-sidebar"
      aria-expanded={!collapsed}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      className="absolute -right-4 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-line/25 bg-page text-ink-muted shadow-sm transition-colors hover:border-focus/40 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-focus/30 lg:flex"
    >
      {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
    </button>
  </aside>
);

const Topbar = ({
  title,
  subtitle,
  menuOpen,
  onOpenMenu,
  onLogout,
}: {
  title: string;
  subtitle: string;
  menuOpen: boolean;
  onOpenMenu: () => void;
  onLogout: () => void;
}) => (
  <header className="sticky top-0 z-30 bg-linear-to-r from-ocean-50/60 via-page to-lime-50/40 backdrop-blur after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-linear-to-r after:from-ocean-200/80 after:via-line/15 after:to-lime-300/70 after:content-[''] dark:from-ocean-900/30 dark:via-page dark:to-lime-900/10 dark:after:from-ocean-400/30 dark:after:via-line/15 dark:after:to-lime-400/30">
    <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open navigation menu"
        aria-controls="app-sidebar"
        aria-expanded={menuOpen}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted transition hover:bg-surface hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-focus/30 lg:hidden"
      >
        <MenuIcon />
      </button>

      <div className="min-w-0">
        <h1 className="truncate text-base font-semibold tracking-tight text-ink">
          {title}
        </h1>
        <p className="hidden truncate text-xs text-ink-muted sm:block">
          {subtitle}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="flex items-center gap-2.5 rounded-full border border-line/10 bg-surface py-1 pl-1 pr-1 sm:pr-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-ocean-500 to-ocean-700 text-xs font-semibold text-white dark:from-lime-400 dark:to-lime-600 dark:text-black">
            AD
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-xs font-semibold text-ink">
              Administrator
            </span>
            <span className="block text-[0.65rem] text-ink-muted">Admin</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          aria-label="Keluar dari akun"
          title="Keluar"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted transition hover:bg-fail/10 hover:text-fail focus:outline-none focus-visible:ring-2 focus-visible:ring-focus/30"
        >
          <LogoutIcon />
        </button>
      </div>
    </div>
  </header>
);

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  "/job-survey": {
    title: "Job Survey",
    subtitle: "Operations",
  },
  "/photo-gallery": {
    title: "Photo Gallery",
    subtitle: "Documents",
  },
};

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("cis_sidebar_collapsed") === "true",
  );
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen]);

  useEffect(() => {
    if (!logoutOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLogoutOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [logoutOpen]);

  const toggleSidebar = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("cis_sidebar_collapsed", String(next));
  };

  const handleLogout = () => {
    setLogoutOpen(false);
    clearToken();
    navigate("/login", { replace: true });
    toast.success("Anda telah keluar.");
  };

  const meta = pageMeta[pathname] ??
    (pathname.startsWith("/job-survey/")
      ? { title: "Job detail", subtitle: "Operations" }
      : {
          title: "CIS Web",
          subtitle: "Container Inspection System",
        });

  return (
    <div className="min-h-screen bg-page">
      <Sidebar
        open={sidebarOpen}
        collapsed={collapsed}
        onClose={() => setSidebarOpen(false)}
        onToggle={toggleSidebar}
      />

      {sidebarOpen && (
        <div
          role="presentation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-cis-charcoal/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ${
          collapsed ? "lg:pl-[80px]" : "lg:pl-[264px]"
        }`}
      >
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          menuOpen={sidebarOpen}
          onOpenMenu={() => setSidebarOpen(true)}
          onLogout={() => setLogoutOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>

      {logoutOpen ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            role="presentation"
            onClick={() => setLogoutOpen(false)}
            className="absolute inset-0 bg-cis-charcoal/50 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="relative w-full max-w-sm overflow-hidden rounded-lg border border-line/15 bg-page shadow-xl"
          >
            <header className="border-b border-line/10 px-5 py-4">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Account
              </p>
              <h2
                id="logout-title"
                className="mt-1 text-lg font-semibold tracking-tight text-ink"
              >
                Log out?
              </h2>
            </header>

            <p className="px-5 py-4 text-sm text-ink-muted">
              You will be returned to the login screen. Unsaved changes in this
              session will be lost.
            </p>

            <footer className="flex justify-end gap-2 border-t border-line/10 px-5 py-4">
              <button
                type="button"
                onClick={() => setLogoutOpen(false)}
                className="inline-flex h-9 items-center justify-center rounded-md border border-line/25 px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-surface"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Log out
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AppLayout;
