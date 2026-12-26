import { useEffect, useState } from "react";
import { Search, Trophy, Users, Gamepad2, ChevronLeft, ChevronRight } from "lucide-react";
import { getAdminProgress } from "../admin.js";

const PAGE_SIZE = 25;

export default function AdminProgress() {
    const [search, setSearch] = useState("");
    const [data, setData] = useState(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load(requestedPage = 1) {
        setLoading(true);
        setError("");
        try {
            const response = await getAdminProgress({
                search: search.trim(),
                page: requestedPage,
            });
            setData(response);
            setPage(requestedPage);
        } catch (err) {
            setError(err.response?.data?.detail || "Impossible de charger la progression.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load(1);
    }, []);

    const totals = data?.results?.totals || {};
    const players = data?.results?.results || [];
    const totalPages = Math.max(1, Math.ceil((data?.count || 0) / PAGE_SIZE));

    return <div className="space-y-6">
        <div>
            <p className="text-sm text-slate-500">Progression des comptes</p>
            <h2 className="mt-1 text-2xl font-black">Scores, XP & niveaux</h2>
            <p className="mt-1 text-sm text-slate-500">Consultation de la progression calculée par le serveur. Les valeurs ne sont pas modifiables manuellement.</p>
        </div>

        <section className="grid gap-3 sm:grid-cols-3">
            {[
                [Users, "Joueurs", totals.players],
                [Trophy, "XP cumulés", Number(totals.total_exp || 0).toLocaleString("fr-FR")],
                [Gamepad2, "Parties terminées", totals.completed_games],
            ].map(([Icon, label, value]) => (
                <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2 text-sm text-slate-500"><Icon size={17} />{label}</div>
                    <p className="mt-3 text-2xl font-black">{value ?? "—"}</p>
                </article>
            ))}
        </section>

        <form onSubmit={event => { event.preventDefault(); load(1); }} className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4">
            <label className="relative min-w-[220px] flex-1">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher un joueur" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm" />
            </label>
            <button disabled={loading} className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">Rechercher</button>
        </form>

        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th className="px-5 py-3">Joueur</th>
                        <th className="px-5 py-3">Niveau</th>
                        <th className="px-5 py-3">Progression du niveau</th>
                        <th className="px-5 py-3">XP cumulés</th>
                        <th className="px-5 py-3">Parties</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {players.map(player => (
                        <tr key={player.id}>
                            <td className="px-5 py-4"><b>{player.full_name || player.username}</b><p className="text-xs text-slate-500">@{player.username}</p></td>
                            <td className="px-5 py-4 font-bold">{player.level}</td>
                            <td className="px-5 py-4">
                                <div className="mb-1 flex justify-between text-xs text-slate-500"><span>{player.current_exp} / {player.target_exp} EXP</span><span>{player.progress_percent}%</span></div>
                                <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-400" style={{ width: player.progress_percent + "%" }} /></div>
                            </td>
                            <td className="px-5 py-4 tabular-nums">{Number(player.total_exp).toLocaleString("fr-FR")}</td>
                            <td className="px-5 py-4">{player.completed_games}</td>
                        </tr>
                    ))}
                    {!loading && !players.length && <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">Aucun joueur trouvé.</td></tr>}
                    {loading && <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">Chargement…</td></tr>}
                </tbody>
            </table>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
                {data?.count ?? 0} joueur{data?.count === 1 ? "" : "s"} · Page {page} sur {totalPages}
            </p>
            <div className="flex items-center gap-2">
                <button type="button" onClick={() => load(page - 1)} disabled={loading || !data?.previous} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none">
                    <ChevronLeft size={16} /> Précédent
                </button>
                <button type="button" onClick={() => load(page + 1)} disabled={loading || !data?.next} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none">
                    Suivant <ChevronRight size={16} />
                </button>
            </div>
        </div>
    </div>;
}
