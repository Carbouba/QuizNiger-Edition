import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, BookOpen, Gamepad2, Trophy, Settings, ShieldCheck, LogOut, UserCog } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const navigation = [
    { label: "Vue d'ensemble", to: "/admin", icon: LayoutDashboard, ready: true },
    { label: "Joueurs", to: "/admin/players", icon: Users, ready: true },
    { label: "Questions & catégories", to: "/admin/content", icon: BookOpen, ready: true },
    { label: "Parties", to: "/admin/games", icon: Gamepad2, ready: true },
    { label: "Scores, XP & niveaux", to: "/admin/progress", icon: Trophy, ready: true },
    { label: "Rôles & accès", to: "/admin/roles", icon: UserCog, ready: true },
    { label: "Paramètres du jeu", to: "/admin/settings", icon: Settings, ready: true },
];

export default function AdminLayout() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    async function handleLogout() {
        await signOut();
        navigate("/connexion");
    }

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900 md:flex">
            <aside className="w-full shrink-0 bg-slate-950 text-white md:min-h-screen md:w-72">
                <div className="border-b border-white/10 px-6 py-6">
                    <NavLink to="/" className="flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-400 text-slate-950">
                            {/*<ShieldCheck size={23} />*/}
                            <img src="/brand-assets/logo/Icon.png" alt=""/>
                        </div>
                        <div><p className="font-black tracking-wide">QuizNiger</p><p className="text-xs text-slate-400">Centre d'administration</p></div>
                    </NavLink>
                </div>
                <nav className="flex gap-1 overflow-x-auto p-3 md:block md:space-y-1">
                    {navigation.filter((item) => item.to !== "/admin/roles" || user?.is_superuser).map((item) => {
                        const Icon = item.icon;
                        return item.ready ? (
                            <NavLink key={item.label} to={item.to} end={item.to === "/admin"} className={({ isActive }) => "flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition " + (isActive ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:bg-white/10 hover:text-white")}>
                                <Icon size={18} />{item.label}
                            </NavLink>
                        ) : (
                            <div key={item.label} className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500" title="Module en cours de mise en place">
                                <Icon size={18} />{item.label}<span className="ml-auto hidden text-[10px] uppercase tracking-wider md:inline">Bientôt</span>
                            </div>
                        );
                    })}
                </nav>
                <div className="border-t border-white/10 p-4 md:mt-8">
                    <p className="truncate text-sm font-semibold">{user?.username || "Administrateur"}</p>
                    <p className="mb-3 text-xs text-slate-400">Accès administrateur</p>
                    <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"><LogOut size={16} /> Déconnexion</button>
                </div>
            </aside>
            <div className="min-w-0 flex-1">
                <header className="border-b border-slate-200 bg-white px-5 py-4 md:px-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Espace sécurisé</p>
                    <h1 className="text-xl font-black">Administration du jeu</h1>
                </header>
                <main className="p-4 md:p-8"><Outlet /></main>
            </div>
        </div>
    );
}
