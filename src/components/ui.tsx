import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export type IconName =
  | "grid"
  | "calendar"
  | "admin"
  | "search"
  | "bell"
  | "chevron"
  | "x"
  | "check"
  | "box"
  | "plus"
  | "more"
  | "arrow"
  | "alert"
  | "chart";

interface IconProps {
  name: IconName;
  className?: string;
}

export function Icon({ name, className = "size-5" }: IconProps) {
  const paths: Record<IconName, ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    calendar: (
      <>
        <path d="M8 2v4M16 2v4M3 9h18" />
        <rect x="3" y="4" width="18" height="17" rx="2" />
      </>
    ),
    admin: (
      <>
        <path d="M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    x: <path d="M18 6 6 18M6 6l12 12" />,
    check: <path d="m5 12 4 4L19 6" />,
    box: (
      <>
        <path d="m21 8-9 5-9-5M3 8l9-5 9 5v8l-9 5-9-5Z" />
        <path d="M12 13v8" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    more: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    arrow: <path d="m5 12 14 0m-5-5 5 5-5 5" />,
    alert: (
      <>
        <path d="M12 9v4M12 17h.01" />
        <path d="M10.3 3.6 2.4 17.2A2 2 0 0 0 4.1 20h15.8a2 2 0 0 0 1.7-2.8L13.7 3.6a2 2 0 0 0-3.4 0Z" />
      </>
    ),
    chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  };

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const styles = {
    primary: "bg-teal-700 text-white shadow-sm hover:bg-teal-800",
    secondary: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    ghost: "text-slate-600 hover:bg-slate-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface StatusProps {
  value: string;
}

export function Status({ value }: StatusProps) {
  const tone =
    value === "Available" || value === "Active" || value === "On time"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
      : value === "Maintenance" || value === "Upcoming"
        ? "bg-amber-50 text-amber-700 ring-amber-600/20"
        : "bg-rose-50 text-rose-700 ring-rose-600/20";

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tone}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {value}
    </span>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Field({ label, className = "", ...props }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      <input
        className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 ${className}`}
        {...props}
      />
    </label>
  );
}

interface BrandProps {
  light?: boolean;
}

export function Brand({ light = false }: BrandProps) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`grid size-10 place-items-center rounded-xl font-black ${light ? "bg-white text-slate-950" : "bg-slate-950 text-white"}`}
      >
        U
      </span>
      <div>
        <p className={`text-base font-extrabold tracking-tight ${light ? "text-white" : "text-slate-950"}`}>
          EquipUSV
        </p>
        <p
          className={`text-[10px] font-semibold uppercase tracking-widest ${light ? "text-slate-400" : "text-slate-500"}`}
        >
          Campus inventory
        </p>
      </div>
    </div>
  );
}

interface ModalShellProps {
  title: string;
  eyebrow?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}

export function ModalShell({
  title,
  eyebrow,
  onClose,
  children,
  wide = false,
}: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
        className={`max-h-[92vh] w-full overflow-auto rounded-3xl bg-white shadow-2xl ${wide ? "max-w-4xl" : "max-w-xl"}`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur">
          <div>
            {eyebrow && (
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-teal-700">
                {eyebrow}
              </p>
            )}
            <h2 className="text-xl font-bold tracking-tight text-slate-950">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface DashboardShellProps {
  children: ReactNode;
  admin?: boolean;
}

export function DashboardShell({ children, admin = false }: DashboardShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const navItems: { path: string; label: string; icon: IconName }[] = [
    { path: "/catalog", label: "Catalog", icon: "grid" },
    { path: "/reservations", label: "My reservations", icon: "calendar" },
    { path: "/administration", label: "Administration", icon: "admin" },
  ];

  const renderNavItem = (item: (typeof navItems)[number], mobile = false) => {
    const active = location.pathname === item.path;
    const common = mobile
      ? `flex flex-col items-center gap-1 rounded-lg py-2 text-[10px] font-bold ${active ? "bg-teal-50 text-teal-800" : "text-slate-500"}`
      : `flex h-full items-center gap-2 border-b-2 px-3 text-sm font-semibold transition ${active ? admin ? "border-teal-400 text-white" : "border-teal-700 text-slate-950" : admin ? "border-transparent text-slate-400 hover:text-white" : "border-transparent text-slate-500 hover:text-slate-900"}`;

    return (
      <button
        key={item.path}
        onClick={() => navigate(item.path)}
        aria-current={active ? "page" : undefined}
        className={common}
      >
        <Icon name={item.icon} className={mobile ? "size-5" : "size-4"} />
        {item.label}
      </button>
    );
  };

  return (
    <div className={`min-h-screen pb-20 md:pb-0 ${admin ? "bg-slate-100" : "bg-stone-50"}`}>
      <header
        className={`sticky top-0 z-30 border-b ${admin ? "border-slate-800 bg-slate-950 text-white" : "border-slate-200 bg-white/95"} backdrop-blur`}
      >
        <div className="mx-auto flex h-18 max-w-[1600px] items-center gap-8 px-5 lg:px-8">
          <Brand light={admin} />
          <nav className="hidden h-full items-center gap-1 md:flex" aria-label="Main navigation">
            {navItems.map((item) => renderNavItem(item))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <button
              className={`relative rounded-full p-2 ${admin ? "text-slate-300 hover:bg-white/10" : "text-slate-500 hover:bg-slate-100"}`}
              aria-label="Notifications"
            >
              <Icon name="bell" />
              <span className="absolute right-1 top-1 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
            <div className={`h-8 w-px ${admin ? "bg-slate-700" : "bg-slate-200"}`} />
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-full bg-teal-100 text-sm font-bold text-teal-800">
                AM
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold">Alex Morgan</p>
                <p className={`text-xs ${admin ? "text-teal-300" : "text-slate-500"}`}>
                  {admin ? "ROLE_ADMIN" : "Student · Media"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1600px] p-5 lg:p-8">{children}</main>
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-3 border-t border-slate-200 bg-white p-2 md:hidden"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => renderNavItem(item, true))}
      </nav>
    </div>
  );
}
