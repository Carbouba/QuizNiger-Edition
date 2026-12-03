import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {CheckCircle, Trophy, User, Users} from 'lucide-react';
import {useQuizGame} from '../hooks/useQuizGame.jsx';
import {getAccessToken} from '../../services/auth.js';
import {getOwnProfile, listGameHistory} from '../../services/social.js';
import {motion} from "motion/react";
import {useAuth} from "../../context/AuthContext.jsx";
import {easeIn} from "motion";

const AVATARS = ['issoufou', 'hadiza', 'amastan', 'aissata', 'oumarou', 'tissalat', 'fati', 'boubacar', 'khadija', 'ali'];

export default function AccountProfileScreen() {
    const {highScore} = useQuizGame();
    const {user, isAuthenticated, updateUser} = useAuth()
    const [profile, setProfile] = useState(null);
    const [history, setHistory] = useState([]);
    const [form, setForm] = useState({full_name: '', avatar: '', country: '', bio: ''});
    const [loading, setLoading] = useState(isAuthenticated);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        if (!isAuthenticated) return undefined;
        let active = true;
        Promise.all([getOwnProfile(), listGameHistory()])
            .then(([ownProfile, games]) => {
                if (!active) return;
                setProfile(ownProfile);
                setHistory(games);
                setForm({
                    full_name: ownProfile.full_name || '',
                    avatar: ownProfile.avatar || '',
                    country: ownProfile.country || '',
                    bio: ownProfile.bio || '',
                });
            })
            .catch((requestError) => {
                if (active) {
                    setError(
                        requestError.response?.data?.detail
                        || requestError.message
                        || 'Impossible de charger le profil.',
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [isAuthenticated]);

    const handleSave = async (event) => {
        event.preventDefault();
        setError('');
        setNotice('');
        setSaving(true);
        try {
            const updated = await updateUser(form);
            setProfile(updated);
            setForm({
                full_name: updated.full_name || '',
                avatar: updated.avatar || '',
                country: updated.country || '',
                bio: updated.bio || '',
            })
            setNotice('Ton profil a été mis à jour.');
        } catch (requestError) {
            const data = requestError.response?.data;
            setError(data?.detail || Object.values(data || {}).flat().find((value) => typeof value === 'string') || requestError.message);
        } finally {
            setSaving(false);
        }
    };

    const avatarSrc = profile?.profile_picture || (profile?.avatar
        ? `/characters/avatars/${profile.avatar}.svg`
        : user?.avatar ? `/characters/avatars/${user.avatar}.svg` : null);
    const displayedScore = isAuthenticated ? profile?.best_score || 0 : 0;

    return (
        <section className="w-full max-w-4xl mx-auto px-4 py-8">
            <header className="mb-6">
                <p className="text-xs font-black uppercase tracking-widest text-qn-terracotta">Mon espace</p>
                <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">Mon profil</h1>
            </header>

            {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</p>}
            {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{notice}</p>}
            {loading ? (
                <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Chargement du profil…</p>
            ) : (
                <motion.div
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                    className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="space-y-6">
                        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-amber-100 bg-amber-50">
                                    {avatarSrc
                                        ? <img src={avatarSrc} alt="" className="h-full w-full object-cover"/>
                                        : <span className="font-display text-2xl font-bold text-qn-terracotta">{(profile?.full_name || user?.user_name || 'QN').slice(0, 2).toUpperCase()}</span>}
                                </div>
                                <div className="min-w-0">
                                    <h2 className="truncate font-display text-2xl font-bold text-slate-900">{profile?.full_name || user?.full_name || 'Joueur QuizNiger'}</h2>
                                    <p className="text-sm font-bold text-qn-terracotta">@{profile?.username || user?.user_name || 'joueur'}</p>
                                    {isAuthenticated && profile && (
                                        <div className={`rounded-full  flex gap-2 items-center mt-1  px-3 py-2`}>
                                            <CheckCircle size={12}/>
                                            <p className={`text-xs font-semibold ${profile?.email_verified ? 'text-emerald-700 ' : 'text-amber-700'}`}>
                                                {profile?.email_verified ? 'Adresse e-mail vérifiée' : 'Adresse e-mail à vérifier'}
                                            </p>
                                        </div>

                                    )}
                                </div>
                            </div>
                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="rounded-2xl bg-amber-50 p-4">
                                    <Trophy size={18} className="mb-2 text-amber-600"/>
                                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Meilleur score</p>
                                    <p className="font-display text-2xl font-bold">{displayedScore} pts</p>
                                </div>
                                <div className="rounded-2xl bg-emerald-50 p-4">
                                    <User size={18} className="mb-2 text-emerald-700"/>
                                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Niveau</p>
                                    <p className="font-display text-2xl font-bold">{profile?.level || 1}</p>
                                </div>
                            </div>
                            {isAuthenticated && (
                                <div className="mt-4">
                                    <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
                                        <span>Expérience</span><span>{profile?.current_exp} / {profile?.target_exp} EXP</span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                        <motion.div
                                            initial={{width: 0}}
                                            animate={{width: `${Math.min(100, (profile?.current_exp / profile?.target_exp) * 100)}%`}}
                                            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                                            className="h-full rounded-full bg-qn-oasis"/>
                                    </div>
                                    <p className="mt-2 text-xs text-slate-500">{profile?.total_play} parties terminées · {profile?.first_try_win} partie(s) parfaite(s)</p>
                                </div>
                            )}
                            <Link to="/communaute" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800">
                                <Users size={16}/> Explorer la communauté
                            </Link>
                        </article>

                        {isAuthenticated && profile ? (
                            <form onSubmit={handleSave} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                                <h2 className="font-display text-xl font-bold">Modifier mes informations</h2>
                                <label className="block text-sm font-bold text-slate-700">
                                    Nom complet
                                    <input value={form.full_name} onChange={(event) => setForm({...form, full_name: event.target.value})} required className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5"/>
                                </label>
                                <label className="block text-sm font-bold text-slate-700">
                                    Avatar
                                    <select value={form.avatar} onChange={(event) => setForm({...form, avatar: event.target.value})} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5">
                                        <option value="">Aucun</option>
                                        {AVATARS.map((avatar) => <option key={avatar} value={avatar}>{avatar}</option>)}
                                    </select>
                                </label>
                                <label className="block text-sm font-bold text-slate-700">
                                    Pays (code à deux lettres)
                                    <input value={form.country} onChange={(event) => setForm({...form, country: event.target.value.toUpperCase().slice(0, 2)})} maxLength={2} placeholder="NE" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5"/>
                                </label>
                                <label className="block text-sm font-bold text-slate-700">
                                    Bio
                                    <textarea value={form.bio} onChange={(event) => setForm({...form, bio: event.target.value})} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5"/>
                                </label>
                                <button disabled={saving} className="btn-3d-green rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-50">
                                    {saving ? 'Enregistrement…' : 'Enregistrer'}
                                </button>
                            </form>
                        ) : (
                            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                                <p className="text-sm text-slate-600">Ton profil invité est enregistré sur cet appareil. Crée un compte pour synchroniser ta progression.</p>
                                <Link to="/inscription" className="mt-4 inline-block font-bold text-qn-terracotta underline">Créer un compte</Link>
                            </div>
                        )}
                    </div>

                    {isAuthenticated && profile && (
                        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                            <h2 className="mb-4 font-display text-lg font-bold">Parties récentes</h2>
                            <div className="space-y-3">
                                {history.slice(0, 8).map((game) => (
                                    <div key={game.id} className="border-t border-slate-100 pt-3">
                                        <p className="font-bold text-slate-800">{game.score} pts · {game.correct_answers}/10 bonnes réponses</p>
                                        <p className="mt-1 text-xs text-slate-500">{new Intl.DateTimeFormat('fr-FR', {dateStyle: 'medium'}).format(new Date(game.played_at))} · +{game.experience_earned} EXP</p>
                                    </div>
                                ))}
                                {history.length === 0 && <p className="text-sm text-slate-500">Tes parties terminées apparaîtront ici.</p>}
                            </div>
                        </aside>
                    )}
                </motion.div>
            )}
        </section>
    );
}
