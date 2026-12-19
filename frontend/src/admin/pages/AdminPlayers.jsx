import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Users, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { getAdminPlayers } from "../admin.js";

export default function AdminPlayers() {
    const [search, setSearch] = useState("");
    const [verified, setVerified] = useState("");
    const [active, setActive] = useState("");
    const [page, setPage] = useState(1);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadPlayers(targetPage = 1) {
        setLoading(true);
        setError("");
        try {
            const data = await getAdminPlayers({
                page: targetPage,
                search: search.trim(),
                verified,
                active,
            });
            setResult(data);
            setPage(targetPage);
        } catch (requestError) {
            setError(requestError.response?.data?.detail || "Impossible de charger les joueurs.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { loadPlayers(1); }, []);

    function handleSearch(event) {
        event.preventDefault();
        loadPlayers(1);
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm text-slate-500">Communauté</p>
                    <h2 className="mt-1 text-2xl font-black">Gestion des joueurs</h2>
                    <p className="mt-1 text-sm text-slate-500">Recherche et consultation des comptes et de leur progression.</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm"><span className="font-bold">{result?.count ?? "—"}</span><span className="ml-2 text-slate-500">joueurs</span></div>
            </div>

            <form onSubmit={handleSearch} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[minmax(220px,1fr)_180px_180px_auto]">
                <label className="relative block">
                    <span className="sr-only">Rechercher un joueur</span>
                    <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nom, identifiant ou e-mail" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-amber-400" />
                </label>
                <select value={verified} onChange={(event) => setVerified(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                    <option value="">Tous les e-mails</option><option value="true">Vérifiés</option><option value="false">Non vérifiés</option>
                </select>
                <select value={active} onChange={(event) => setActive(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                    <option value="">Tous les comptes</option><option value="true">Actifs</option><option value="false">Désactivés</option>
                </select>
                <button type="submit" disabled={loading} className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50">Rechercher</button>
            </form>

            {error && <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4"><Users size={18} /><h3 className="font-bold">Répertoire des joueurs</h3></div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Joueur</th><th className="px-5 py-3">Niveau</th><th className="px-5 py-3">XP total</th><th className="px-5 py-3">Pays</th><th className="px-5 py-3">E-mail</th><th className="px-5 py-3">Compte</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {(result?.results || []).map((player) => (
                                <tr key={player.id} className="hover:bg-slate-50/70">
                                    <td className="px-5 py-4"><p className="font-bold">{player.full_name || player.username}</p><p className="mt-0.5 text-xs text-slate-500">@{player.username} · {player.email}</p><Link to={`/admin/players/${player.id}`} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900">Voir la fiche <ExternalLink size={12} /></Link></td>
                                    <td className="px-5 py-4 font-semibold">{player.level}</td>
                                    <td className="px-5 py-4 tabular-nums">{Number(player.total_exp).toLocaleString("fr-FR")}</td>
                                    <td className="px-5 py-4">{player.country || "—"}</td>
                                    <td className="px-5 py-4"><span className={player.email_verified ? "text-emerald-700" : "text-amber-700"}>{player.email_verified ? "Vérifié" : "Non vérifié"}</span></td>
                                    <td className="px-5 py-4"><span className={player.is_active ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700" : "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"}>{player.is_active ? "Actif" : "Désactivé"}</span></td>
                                </tr>
                            ))}
                            {!loading && !result?.results?.length && <tr><td colSpan="6" className="px-5 py-12 text-center text-slate-400">Aucun joueur ne correspond à cette recherche.</td></tr>}
                            {loading && <tr><td colSpan="6" className="px-5 py-12 text-center text-slate-400">Chargement des joueurs…</td></tr>}
                        </tbody>
                    </table>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
                    <p className="text-xs text-slate-500">Page {page} · {result?.count ?? 0} résultat(s)</p>
                    <div className="flex gap-2">
                        <button onClick={() => loadPlayers(page - 1)} disabled={!result?.previous || loading} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"><ChevronLeft size={16} /> Précédent</button>
                        <button onClick={() => loadPlayers(page + 1)} disabled={!result?.next || loading} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40">Suivant <ChevronRight size={16} /></button>
                    </div>
                </div>
            </div>
        </div>
    );
}
