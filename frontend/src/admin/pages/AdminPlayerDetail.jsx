import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Save, ShieldAlert, UserRound, Gamepad2, Trophy } from "lucide-react";
import { getAdminPlayer, updateAdminPlayer } from "../admin.js";
import { useAuth } from "../../context/AuthContext.jsx";

function Stat({ icon: Icon, label, value }) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-sm text-slate-500"><Icon size={16} />{label}</div><p className="mt-2 text-2xl font-black">{value}</p></div>;
}

export default function AdminPlayerDetail() {
    const { id } = useParams();
    const { user: admin } = useAuth();
    const [player, setPlayer] = useState(null);
    const [form, setForm] = useState({ full_name: "", country: "", bio: "" });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    async function loadPlayer() {
        setLoading(true); setError("");
        try {
            const data = await getAdminPlayer(id);
            setPlayer(data);
            setForm({ full_name: data.full_name || "", country: data.country || "", bio: data.bio || "" });
        } catch (err) {
            setError(err.response?.data?.detail || "Impossible de charger ce joueur.");
        } finally { setLoading(false); }
    }
    useEffect(() => { loadPlayer(); }, [id]);

    function change(field, value) { setForm(current => ({ ...current, [field]: value })); }

    async function saveProfile(event) {
        event.preventDefault(); setSaving(true); setError(""); setNotice("");
        try {
            const data = await updateAdminPlayer(id, form);
            setPlayer(data); setNotice("Les informations du profil ont été enregistrées.");
        } catch (err) { setError(err.response?.data?.detail || "Enregistrement impossible."); }
        finally { setSaving(false); }
    }

    async function toggleAccount() {
        const action = player.is_active ? "suspendre" : "réactiver";
        if (!window.confirm(`Confirmer : ${action} le compte de ${player.username} ?`)) return;
        setSaving(true); setError(""); setNotice("");
        try {
            const data = await updateAdminPlayer(id, { is_active: !player.is_active });
            setPlayer(data); setNotice(data.is_active ? "Compte réactivé." : "Compte suspendu.");
        } catch (err) { setError(err.response?.data?.detail || "Cette opération est impossible."); }
        finally { setSaving(false); }
    }

    if (loading) return <p className="py-12 text-center text-slate-500">Chargement du joueur…</p>;
    if (!player) return <div className="space-y-4"><p className="text-rose-700">{error || "Joueur introuvable."}</p><Link className="text-sm font-semibold text-amber-700" to="/admin/players">Retour aux joueurs</Link></div>;

    return <div className="mx-auto max-w-5xl space-y-6">
        <Link to="/admin/players" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950"><ArrowLeft size={17} />Retour aux joueurs</Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-100 text-amber-800"><UserRound size={26} /></div><div><p className="text-sm text-slate-500">Fiche joueur</p><h2 className="text-2xl font-black">{player.full_name || player.username}</h2><p className="text-sm text-slate-500">@{player.username} · {player.email}</p></div></div>
            <span className={player.is_active ? "rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700" : "rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"}>{player.is_active ? "Compte actif" : "Compte désactivé"}</span>
        </div>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        {notice && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
        <div className="grid gap-3 sm:grid-cols-3"><Stat icon={Trophy} label="Niveau" value={player.level} /><Stat icon={Gamepad2} label="Parties jouées" value={player.games_count} /><Stat icon={Trophy} label="XP cumulée" value={Number(player.total_exp).toLocaleString("fr-FR")} /></div>
        <form onSubmit={saveProfile} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div><h3 className="font-bold">Informations du profil</h3><p className="mt-1 text-sm text-slate-500">Les identifiants et les données de progression ne sont pas modifiables ici.</p></div>
            <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-1.5 text-sm font-semibold">Nom complet<input value={form.full_name} onChange={e => change("full_name", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-amber-400" /></label>
                <label className="space-y-1.5 text-sm font-semibold">Pays<input value={form.country} onChange={e => change("country", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-amber-400" /></label>
            </div>
            <label className="block space-y-1.5 text-sm font-semibold">Biographie<textarea rows="4" value={form.bio} onChange={e => change("bio", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-amber-400" /></label>
            <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Save size={16} />Enregistrer les modifications</button>
        </form>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-start gap-3"><ShieldAlert className="mt-0.5 text-amber-700" size={20} /><div><h3 className="font-bold">État du compte</h3><p className="mt-1 text-sm text-slate-600">{admin?.is_superuser ? "Seul le superadministrateur peut effectuer cette action." : "La suspension et la réactivation sont réservées au superadministrateur."}</p></div></div>
            {admin?.is_superuser && <button type="button" onClick={toggleAccount} disabled={saving} className={player.is_active ? "rounded-xl border border-rose-300 px-4 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50" : "rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"}>{player.is_active ? "Suspendre le compte" : "Réactiver le compte"}</button>}
        </div>
    </div>;
}
