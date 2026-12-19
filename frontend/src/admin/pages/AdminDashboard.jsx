import { useEffect, useState } from "react";
import { Activity, BookOpen, Gamepad2, Star, Users, Trophy, RefreshCw } from "lucide-react";
import { getAdminDashboard } from "../admin.js";

const metrics = [
    { key: "players", label: "Joueurs", icon: Users },
    { key: "questions", label: "Questions", icon: BookOpen },
    { key: "games", label: "Parties enregistrées", icon: Gamepad2 },
    { key: "completed_games", label: "Parties terminées", icon: Activity },
    { key: "teams", label: "Équipes", icon: Users },
    { key: "reviews", label: "Avis reçus", icon: Star },
];

function MetricCard({ label, value, icon: Icon }) {
    return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700"><Icon size={19} /></span></div>
        <p className="mt-4 text-3xl font-black tracking-tight">{Number(value || 0).toLocaleString("fr-FR")}</p>
    </article>;
}

export default function AdminDashboard() {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    async function loadDashboard() {
        setLoading(true); setError("");
        try { setData(await getAdminDashboard()); }
        catch (requestError) { setError(requestError.response?.data?.detail || "Impossible de charger les statistiques."); }
        finally { setLoading(false); }
    }
    useEffect(() => { loadDashboard(); }, []);

    if (loading && !data) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Chargement des données du jeu…</div>;
    if (error && !data) return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6"><p className="font-semibold text-rose-800">{error}</p><button onClick={loadDashboard} className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Réessayer</button></div>;

    const counts = data?.counts || {};
    return <div className="space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-sm text-slate-500">Vue générale</p><h2 className="mt-1 text-2xl font-black">Tableau de bord</h2><p className="mt-1 text-sm text-slate-500">Aperçu des données enregistrées dans QuizNiger.</p></div>
            <button onClick={loadDashboard} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Actualiser</button>
        </div>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{metrics.map((metric) => <MetricCard key={metric.key} {...metric} value={counts[metric.key]} />)}</section>
        <section className="grid gap-4 xl:grid-cols-3">
            <article className="rounded-2xl bg-slate-950 p-6 text-white xl:col-span-1">
                <div className="flex items-center gap-2 text-amber-300"><Trophy size={19} /><span className="text-sm font-semibold">Progression globale</span></div>
                <p className="mt-5 text-4xl font-black">{Number(data?.total_experience || 0).toLocaleString("fr-FR")}</p>
                <p className="mt-1 text-sm text-slate-400">XP cumulés sur les profils joueurs</p>
                <p className="mt-5 text-xs text-slate-400">{counts.active_questions || 0} questions actives sur {counts.questions || 0}</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-2">
                <h3 className="font-bold">Parties récentes</h3>
                <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="text-xs uppercase text-slate-400"><tr><th className="pb-3">Joueur</th><th className="pb-3">Score</th><th className="pb-3">XP</th><th className="pb-3">État</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                        {(data?.recent_games || []).map((game) => <tr key={game.id}><td className="py-3 font-semibold">{game.player}</td><td className="py-3 tabular-nums">{game.score}</td><td className="py-3 tabular-nums">{game.experience_earned}</td><td className="py-3"><span className={game.is_completed ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700" : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700"}>{game.is_completed ? "Terminée" : "En cours"}</span></td></tr>)}
                        {!data?.recent_games?.length && <tr><td colSpan="4" className="py-5 text-center text-slate-400">Aucune partie enregistrée.</td></tr>}
                    </tbody>
                </table></div>
            </article>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold">Joueurs les plus expérimentés</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {(data?.top_players || []).map((player, index) => <div key={player.username} className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-bold text-slate-400">#{index + 1}</p><p className="mt-2 truncate text-sm font-bold">{player.full_name || player.username}</p><p className="mt-1 text-xs text-slate-500">Niveau {player.level} · {Number(player.total_exp).toLocaleString("fr-FR")} XP</p></div>)}
                {!data?.top_players?.length && <p className="text-sm text-slate-400">Aucun joueur enregistré.</p>}
            </div>
        </section>
    </div>;
}
