import { useLocation, useNavigate } from "react-router-dom";

interface NavbarProps {
  admin?: boolean;
}

const links = [
  { path: "/catalog", label: "Catalog", icon: "grid" },
  { path: "/reservations", label: "My reservations", icon: "calendar" },
  { path: "/administration", label: "Administration", icon: "admin" },
] as const;

type NavIconName = (typeof links)[number]["icon"];

function NavIcon({ name, className = "size-4" }: { name: NavIconName; className?: string }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    calendar: <><path d="M8 2v4M16 2v4M3 9h18" /><rect x="3" y="4" width="18" height="17" rx="2" /></>,
    admin: <><path d="M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01" /></>,
  };
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Navbar({ admin = false }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      <header
        className={`sticky top-0 z-30 border-b ${admin ? "border-slate-800 bg-slate-950 text-white" : "border-slate-200 bg-white/95"} backdrop-blur`}
      >
        <div className="mx-auto flex h-18 max-w-[1600px] items-center gap-8 px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <span className={`grid size-10 place-items-center rounded-xl font-black ${admin ? "bg-white text-slate-950" : "bg-slate-950 text-white"}`}>U</span>
            <div>
              <p className="text-base font-extrabold tracking-tight">EquipUSV</p>
              <p className={`text-[10px] font-semibold uppercase tracking-widest ${admin ? "text-slate-400" : "text-slate-500"}`}>Campus inventory</p>
            </div>
          </div>
          <nav className="hidden h-full items-center gap-1 md:flex" aria-label="Main navigation">
            {links.map((item) => {
              const active = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-full items-center gap-2 border-b-2 px-3 text-sm font-semibold transition ${active ? admin ? "border-teal-400 text-white" : "border-teal-700 text-slate-950" : admin ? "border-transparent text-slate-400 hover:text-white" : "border-transparent text-slate-500 hover:text-slate-900"}`}
                >
                  <NavIcon name={item.icon} />{item.label}
                </button>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <button
              className={`relative rounded-full p-2 ${admin ? "text-slate-300 hover:bg-white/10" : "text-slate-500 hover:bg-slate-100"}`}
              aria-label="Notifications"
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
              </svg>
              <span className="absolute right-1 top-1 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
            <div className={`h-8 w-px ${admin ? "bg-slate-700" : "bg-slate-200"}`} />
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-full bg-teal-100 text-sm font-bold text-teal-800">AM</div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold">Alex Morgan</p>
                <p className={`text-xs ${admin ? "text-teal-300" : "text-slate-500"}`}>{admin ? "ROLE_ADMIN" : "Student · Media"}</p>
              </div>
            </div>
          </div>
        </div>
      </header>
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-3 border-t border-slate-200 bg-white p-2 md:hidden" aria-label="Mobile navigation">
        {links.map((item) => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-lg py-2 text-[10px] font-bold ${active ? "bg-teal-50 text-teal-800" : "text-slate-500"}`}
            >
              <NavIcon name={item.icon} className="size-5" />{item.label}
            </button>
          );
        })}
      </nav>
    </>
  );
}
