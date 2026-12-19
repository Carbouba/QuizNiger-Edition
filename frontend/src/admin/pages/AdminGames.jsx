import { useEffect, useState } from "react";
import { Search, Gamepad2, Eye, X, CheckCircle2, XCircle, Clock3, Lightbulb } from "lucide-react";
import { getAdminGames, getAdminGame } from "../admin.js";

function Stat({ label, value }) {
    return <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-xl font-black">{value}</p></div>;
}
function formatDate(value) {
    return value ? new Date(value).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }) : "—";
}

export default function AdminGames() {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);
    const [result, setResult] = useState({ results: [], count: 0, total_pages: 1 });
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [error, setError] = useState("");

    async function loadGames() {
        setLoading(true); setError("");
        try { setResult(await getAdminGames({ search, status: statusFilter, page, page_size: 20 })); }
        catch (err) { setError(err.response?.data?.detail || "Impossible de charger les parties."); }
        finally { setLoading(false); }
    }
    useEffect(() => { loadGames(); }, [search, statusFilter, page]);

    async function openGame(id) {
        setSelected(null); setDetailLoading(true); setError("");
        try { setSelected(await getAdminGame(id)); }
        catch (err) { setError(err.response?.data?.detail || "Impossible de charger le détail de la partie."); }
        finally { setDetailLoading(false); }
    }

    return <div className="mx-auto max-w-6xl space-y-6">
        <div><p className="text-sm font-semibold text-amber-700">Suivi du jeu</p><h2 className="text-2xl font-black">Historique des parties</h2><p className="mt-1 text-sm text-slate-500">Consultez les résultats et le détail des réponses enregistrées.</p></div>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <div className="flex flex-wrap gap-3">
            <div className="relative min-w-56 flex-1"><Search size={17} className="absolute left-3 top-3 text-slate-400" /><input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Rechercher un joueur…" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-amber-400" /></div>
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">Toutes les parties</option><option value="completed">Terminées</option><option value="active">En cours / inachevées</option></select>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {loading ? <p className="p-10 text-center text-slate-500">Chargement des parties…</p> : !result.results.length ? <div className="p-10 text-center text-slate-500"><Gamepad2 className="mx-auto mb-2" /><p>Aucune partie trouvée.</p></div> : <>
                <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Joueur</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Résultat</th><th className="px-4 py-3">XP</th><th className="px-4 py-3">Réponses</th><th className="px-4 py-3">État</th><th className="px-4 py-3"></th></tr></thead>
                    <tbody className="divide-y divide-slate-100">{result.results.map(game => <tr key={game.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-4"><p className="font-bold">{game.player}</p><p className="text-xs text-slate-400">{game.username || "Session anonyme"}</p></td>
                        <td className="px-4 py-4 text-slate-600">{formatDate(game.played_at)}</td>
                        <td className="px-4 py-4 font-bold tabular-nums">{game.score}</td>
                        <td className="px-4 py-4 tabular-nums">{game.experience_earned}</td>
                        <td className="px-4 py-4"><span className="font-semibold text-emerald-700">{game.correct_answers} ✓</span><span className="mx-1 text-slate-300">/</span><span className="text-rose-700">{game.wrong_answers} ✕</span></td>
                        <td className="px-4 py-4"><span className={game.is_completed ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700" : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700"}>{game.is_completed ? "Terminée" : "Inachevée"}</span></td>
                        <td className="px-4 py-4"><button onClick={() => openGame(game.id)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50"><Eye size={14} />Détail</button></td>
                    </tr>)}</tbody>
                </table></div>
                <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500"><span>{result.count} partie(s)</span><div className="flex items-center gap-3"><button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-30">Précédent</button><span>{result.page || page} / {result.total_pages || 1}</span><button disabled={page >= (result.total_pages || 1)} onClick={() => setPage(p => p + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-30">Suivant</button></div></div>
            </>}
        </div>

        {(selected || detailLoading) && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-6">
            <div className="my-auto w-full max-w-4xl space-y-5 rounded-2xl bg-white p-5 shadow-xl sm:p-7">
                <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-amber-700">Rapport de partie</p><h3 className="text-xl font-black">{selected?.player || "Chargement…"}</h3>{selected && <p className="text-xs text-slate-500">{formatDate(selected.played_at)} · {selected.username || "Joueur anonyme"}</p>}</div><button onClick={() => setSelected(null)} className="rounded-lg p-2 hover:bg-slate-100"><X /></button></div>
                {detailLoading ? <p className="py-12 text-center text-slate-500">Chargement du détail…</p> : selected && <>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Stat label="Score" value={selected.score} /><Stat label="XP gagnée" value={selected.experience_earned} /><Stat label="Bonnes réponses" value={selected.correct_answers} /><Stat label="Indices utilisés" value={selected.hints_used} /></div>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><Clock3 size={14} />{selected.is_completed ? "Partie terminée" : "Partie inachevée"}</span><span>Fin de session : {formatDate(selected.expires_at)}</span></div>
                    <div className="space-y-3"><h4 className="font-bold">Réponses de la partie ({selected.answers.length})</h4>
                        {selected.answers.map(answer => <div key={answer.position} className="rounded-xl border border-slate-200 p-4">
                            <div className="flex items-start justify-between gap-3"><p className="font-semibold"><span className="mr-2 text-slate-400">#{answer.position}</span>{answer.question}</p>{answer.is_correct === true ? <CheckCircle2 className="shrink-0 text-emerald-600" /> : answer.is_correct === false ? <XCircle className="shrink-0 text-rose-600" /> : <Clock3 className="shrink-0 text-amber-600" />}</div>
                            <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><p className="text-slate-600">Réponse donnée : <strong className="text-slate-900">{answer.submitted_answer || "Aucune"}</strong></p><p className="text-slate-600">Réponse correcte : <strong className="text-slate-900">{answer.correct_answer}</strong></p></div>
                            {answer.hint_used && <p className="mt-2 flex items-center gap-1 text-xs text-amber-700"><Lightbulb size={13} />Indice utilisé</p>}
                            {answer.explanation && <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{answer.explanation}</p>}
                        </div>)}
                    </div>
                </>}
            </div>
        </div>}
    </div>;
}
