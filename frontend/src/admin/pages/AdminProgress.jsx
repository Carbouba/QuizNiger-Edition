import { useEffect, useState } from "react";
import { Search, Trophy, Users, Gamepad2 } from "lucide-react";
import { getAdminProgress } from "../admin.js";

export default function AdminProgress() {
    const [search, setSearch] = useState("");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    async function load() {
        setLoading(true); setError("");
        try { setData(await getAdminProgress({ search: search.trim() })); }
        catch (err) { setError(err.response?.data?.detail || "Impossible de charger la progression."); }
        finally { setLoading(false); }
    }
    useEffect(() => { load(); }, []);
    const totals = data?.results?.totals || {};
    const players = data?.results?.results || [];
    return <div className="space-y-6">
        <div><p className="text-sm text-slate-500">Progression des comptes</p><h2 className="mt-1 text-2xl font-black">Scores, XP & niveaux</h2><p className="mt-1 text-sm text-slate-500">Consultation de la progression calculée par le serveur. Les valeurs ne sont pas modifiables manuellement.</p></div>
        <section className="grid gap-3 sm:grid-cols-3">
            {[[Users,"Joueurs",totals.players],[Trophy,"XP cumulés",Number(totals.total_exp || 0).toLocaleString("fr-FR")],[Gamepad2,"Parties terminées",totals.completed_games]].map(([Icon,label,value]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><Icon size={17}/>{label}</div><p className="mt-3 text-2xl font-black">{value ?? "—"}</p></article>)}
        </section>
        <form onSubmit={e => {e.preventDefault();load();}} className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4">
            <label className="relative min-w-[220px] flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un joueur" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm"/></label>
            <button className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white">Rechercher</button>
        </form>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Joueur</th><th className="px-5 py-3">Niveau</th><th className="px-5 py-3">Progression du niveau</th><th className="px-5 py-3">XP cumulés</th><th className="px-5 py-3">Parties</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{players.map(p=><tr key={p.id}><td className="px-5 py-4"><b>{p.full_name || p.username}</b><p className="text-xs text-slate-500">@{p.username}</p></td><td className="px-5 py-4 font-bold">{p.level}</td><td className="px-5 py-4"><div className="mb-1 flex justify-between text-xs text-slate-500"><span>{p.current_exp} / {p.target_exp} EXP</span><span>{p.progress_percent}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-400" style={{width:p.progress_percent+"%"}}/></div></td><td className="px-5 py-4 tabular-nums">{Number(p.total_exp).toLocaleString("fr-FR")}</td><td className="px-5 py-4">{p.completed_games}</td></tr>)}
            {!loading && !players.length && <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">Aucun joueur trouvé.</td></tr>}
            {loading && <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">Chargement…</td></tr>}</tbody></table>
        </div>
    </div>;
}
