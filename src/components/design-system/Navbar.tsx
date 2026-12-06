import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";

interface NavbarProps { admin?: boolean; }
const links = [
  { path: "/catalog", label: "Catalog", icon: "grid" },
  { path: "/reservations", label: "Reservations", icon: "calendar" },
  { path: "/profile", label: "Profile", icon: "user" },
  { path: "/administration", label: "Administration", icon: "admin" },
] as const;
type NavIconName = (typeof links)[number]["icon"];

function NavIcon({ name, className = "size-4" }: { name: NavIconName; className?: string }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    calendar: <><path d="M8 2v4M16 2v4M3 9h18" /><rect x="3" y="4" width="18" height="17" rx="2" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    admin: <path d="M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01" />,
  };
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Navbar({ admin = false }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const visibleLinks = links.filter((item) => user?.role === "ADMIN" ? item.path === "/administration" : item.path !== "/administration");
  function handleSignOut() { signOut(); navigate("/", { replace: true }); }

  return (
    <>
      <header className={"sticky top-0 z-30 border-b backdrop-blur " + (admin ? "border-slate-800 bg-slate-950 text-white" : "border-slate-200 bg-white/95")}>
        <div className="mx-auto flex h-18 max-w-[1600px] items-center gap-4 px-5 lg:gap-8 lg:px-8">
          <div className="flex items-center gap-3"><span className={"grid size-10 place-items-center rounded-xl font-black " + (admin ? "bg-white text-slate-950" : "bg-slate-950 text-white")}>U</span><div><p className="text-base font-extrabold tracking-tight">EquipUSV</p><p className={"text-[10px] font-semibold uppercase tracking-widest " + (admin ? "text-slate-400" : "text-slate-500")}>Campus inventory</p></div></div>
          <nav className="ml-auto hidden h-full items-center gap-1 md:flex" aria-label="Main navigation">
            {visibleLinks.map((item) => {
              const active = location.pathname === item.path;
              const tone = active ? (admin ? "border-teal-400 text-white" : "border-teal-700 text-slate-950") : (admin ? "border-transparent text-slate-400 hover:text-white" : "border-transparent text-slate-500 hover:text-slate-900");
              return <button key={item.path} onClick={() => navigate(item.path)} aria-current={active ? "page" : undefined} className={"flex h-full items-center gap-2 border-b-2 px-3 text-sm font-semibold transition " + tone}><NavIcon name={item.icon} />{item.label}</button>;
            })}
          </nav>
          <div className="ml-auto flex items-center gap-3 md:ml-0"><span className={"hidden max-w-48 truncate text-xs sm:block " + (admin ? "text-slate-300" : "text-slate-500")} title={user?.email}>{user?.email}</span><button onClick={handleSignOut} className={"rounded-lg px-3 py-2 text-xs font-bold " + (admin ? "bg-white/10 text-white hover:bg-white/15" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>Sign out</button></div>
        </div>
      </header>
      <nav className={"fixed bottom-0 left-0 right-0 z-30 grid border-t border-slate-200 bg-white p-2 md:hidden " + (visibleLinks.length === 1 ? "grid-cols-1" : visibleLinks.length === 2 ? "grid-cols-2" : "grid-cols-3")} aria-label="Mobile navigation">
        {visibleLinks.map((item) => {
          const active = location.pathname === item.path;
          return <button key={item.path} onClick={() => navigate(item.path)} aria-current={active ? "page" : undefined} className={"flex flex-col items-center gap-1 rounded-lg py-2 text-[10px] font-bold " + (active ? "bg-teal-50 text-teal-800" : "text-slate-500")}><NavIcon name={item.icon} className="size-5" />{item.label}</button>;
        })}
      </nav>
    </>
  );
}
