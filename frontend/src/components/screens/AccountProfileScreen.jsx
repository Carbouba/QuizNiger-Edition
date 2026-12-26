import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
    CheckCircle,
    Trophy,
    Upload,
    User,
    Users,
    BadgeCheck,
    Award,
    BadgeX,
    BowArrow,
    Gamepad2,
    Loader2
} from 'lucide-react';
import {useQuizGame} from '../hooks/useQuizGame.jsx';
import {
    deleteAccount as deleteAccountRequest,
    getOwnProfile,
    listGameHistory,
    resetAccountProgress,
} from '../../services/social.js';
import {motion} from "motion/react";
import {useAuth} from "../../context/AuthContext.jsx";
import InfoTip from "../ui/InfoTip.jsx";
import AnimatedNumber from "../ui/AnimatedNumber.jsx";
import AccountActionModal from "../ui/AccountActionModal.jsx";
import CustomSelect from "../ui/CustomSelect.jsx";
import {resendVerificationEmail} from "../../services/auth.js";
import UserProfileAvatar from "../ui/UserProfileAvatar.jsx";


const AVAILABLE_PROFIL_AVATARS = [
    {slug: "issoufou", name: "Issoufou"},
    {slug: "hadiza", name: "Hadiza"},
    {slug: "amastan", name: "Amastan"},
    {slug: "aissata", name: "Aïssata"},
    {slug: "oumarou", name: "Oumarou"},
    {slug: "tissalat", name: "Tissalat"},
    {slug: "fati", name: "Fati"},
    {slug: "boubacar", name: "Boubacar"},
    {slug: "khadija", name: "Khadija"},
    {slug: "ali", name: "Ali"}
];
const countries = [
    "Niger",
    "Nigeria",
    "Mali",
    "Bourkina",
    "Paris"
]




export default function AccountProfileScreen() {
    const {playError, playButtonClick} = useQuizGame();
    const {user, isAuthenticated, updateUser, signOut, refreshUser} = useAuth()
    const [profile, setProfile] = useState(null);
    const [history, setHistory] = useState([]);
    const [form, setForm] = useState({full_name: '', avatar: '', country: '', bio: ''});
    const [loading, setLoading] = useState(isAuthenticated);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [activeTab, setActiveTab] = useState('informations');
    const [accountActionModalOpen, setAccountActionModalOpen] = useState(false);
    const [action, setAction] = useState('');
    const [previewUrl, setPreviewUrl] = useState(null);
    const [profilePicture, setProfilePicture] = useState(null);
    const [pendingPictureRemoval, setPendingPictureRemoval] = useState(false);
    const [showAllAvatars, setShowAllAvatars] = useState(false);
    const [resendVerification, setResendVerification] = useState(false);
    const [isDeactivated, setDeactivated] = useState(false);


    const visibleAvatars = showAllAvatars ? AVAILABLE_PROFIL_AVATARS : AVAILABLE_PROFIL_AVATARS.slice(0, 4);

    useEffect(() => {
        if (!isAuthenticated) return undefined;
        let active = true;
        Promise.all([getOwnProfile(), listGameHistory()])
            .then(([ownProfile, games]) => {
                if (!active) return;
                setProfile(ownProfile);
                console.log("me:", ownProfile);
                // setPreviewUrl(ownProfile?.profile_picture)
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

    // La suppression reste en attente jusqu'à la validation du formulaire.
    const handleRemoveProfile = () => {
        setProfilePicture(null);
        setPreviewUrl(null);
        setPendingPictureRemoval(true);
        setForm((current) => ({...current, avatar: ''}));
        setError('');
        setNotice('La suppression sera appliquée après avoir cliqué sur « Enregistrer ».');
    };

    // La sélection d'une image ne fait qu'actualiser l'aperçu local.
    const handleProfilePictureChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError('');
        setNotice('');

        if (!file.type.startsWith('image/')) {
            setError('Veuillez sélectionner un fichier image valide (JPG, PNG, WebP).');
            event.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("L'image ne doit pas dépasser 5 Mo.");
            event.target.value = '';
            return;
        }

        setProfilePicture(file);
        setPendingPictureRemoval(false);
        setForm((current) => ({...current, avatar: ''}));
        setPreviewUrl(URL.createObjectURL(file));
        event.target.value = '';
    };

    // Libère les URL d'aperçu locales lorsque l'aperçu change ou que l'écran se ferme.
    useEffect(() => () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    useEffect(() => {
        setTimeout(() => {
            setNotice('')
            setError('')
        }, 3000);
    }, [notice, error])

    const handleSave = async (event) => {
        event.preventDefault();
        setError('');
        setNotice('');
        setSaving(true);
        try {
            let payload = {...form};

            if (profilePicture) {
                payload = new FormData();
                Object.entries(form).forEach(([key, value]) => payload.append(key, value));
                // Le backend vide l'avatar lorsqu'une photo est envoyée.
                payload.delete('avatar');
                payload.append('profile_picture', profilePicture);
            } else if (pendingPictureRemoval) {
                payload.profile_picture = null;
            }

            const updated = await updateUser(payload);
            setProfile(updated);
            setForm({
                full_name: updated.full_name || '',
                avatar: updated.avatar || '',
                country: updated.country || '',
                bio: updated.bio || '',
            });
            setProfilePicture(null);
            setPendingPictureRemoval(false);
            setPreviewUrl(null);
            await refreshUser();
            setNotice('Ton profil a été mis à jour.');
        } catch (requestError) {
            const data = requestError.response?.data;
            setError(data?.detail || Object.values(data || {}).flat().find((value) => typeof value === 'string') || requestError.message);
        } finally {
            setSaving(false);
        }
    };

    function formatDate(value) {
        return new Intl.DateTimeFormat('fr-FR', {dateStyle: 'medium'}).format(new Date(value));
    }

    const resetScore = async () => {
        try {
            const result = await resetAccountProgress();
            setNotice(result.detail || 'Progression réinitialisée.');
            setProfile((current) => current ? {
                ...current, level: result.level, current_exp: result.current_exp, target_exp: 100, best_score: 0, total_score: 0,
            } : current);
            await refreshUser();
        } catch (requestError) {
            setError(requestError.response?.data?.detail || requestError.message || 'Réinitialisation impossible.');
        }
    };

    const deleteAccount = async () => {
        try {
            await deleteAccountRequest();
            signOut();
            window.location.assign('/');
        } catch (requestError) {
            setError(requestError.response?.data?.detail || requestError.message || 'Suppression impossible.');
        }
    };

    const handleValidate = () => {
        if (!action) return;

        if (action === 'delete') deleteAccount()

        if (action === 'reset') resetScore()
    }

    const handleResendVerification = async () => {
        setResendVerification(true)
        try {
            const result = await resendVerificationEmail()
            setNotice(result.detail)
            setResendVerification(false)
            await refreshUser();
        }catch (requestError) {
            if (requestError.status === 403) {
                console.log(requestError.message)
                setDeactivated(true)
            }
            setError(requestError.response?.data?.detail || requestError.message || 'Impossible d\'envoyer un nouveau email. Ressayer plus tard')
            setResendVerification(false)
        }
    }

    const hasPendingAvatarChange = form.avatar !== (profile?.avatar || '');
    const avatarSrc = previewUrl || (
        pendingPictureRemoval || hasPendingAvatarChange
            ? (form.avatar ? `/characters/avatars/${form.avatar}.svg` : null)
            : profile?.profile_picture || (profile?.avatar
                ? `/characters/avatars/${profile.avatar}.svg`
                : user?.avatar ? `/characters/avatars/${user.avatar}.svg` : null)
    );
    const displayedScore = isAuthenticated ? profile?.best_score || 0 : 0;
    const displayedCareerScore = isAuthenticated ? profile?.total_score || 0 : 0;

    return (
        <section className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-8 overflow-x-hidden">
            <header className="mb-6">
                <p className="text-xs font-black uppercase tracking-widest text-qn-terracotta">Mon espace</p>
                <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">Mon profil</h1>
            </header>

             {isDeactivated && <p role="alert"
                         className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">
                 Trop de tentatives infructueuses. Votre compte a été bloqué pour e-mail invalide.
             </p>}

            {!profile?.email_verified && !isDeactivated && (
                            <div
                            className=" sm:flex  sm:items-center sm:justify-between mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950 space-y-2 ">
                            <p>un lien de vérification est envoyé par e-mail, vérifier votre boite email pour activer
                                votre compte.</p>
                            <button onClick={() => {
                                playButtonClick()
                                handleResendVerification()
                            }}
                                    className="btn btn-3d-orange items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-bold disabled:opacity-50"
                                    disabled={resendVerification}
                            >
                                {resendVerification
                                    ? <div className="flex items-center justify-center gap-2">
                                        <Loader2 size={18} className="animate-spin"/>
                                        <p className="text-white">Envoie en cours…</p>
                                    </div>
                                    : <span>Renvoyer l'email</span>}
                            </button>
                        </div>
                        )}

            {error && <p role="alert"
                         className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</p>}
            {notice && <p role="status"
                          className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{notice}</p>}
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
                                <div className="relative mb-4">
                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-amber-100 bg-amber-50">
                                        {avatarSrc
                                            ? <img src={avatarSrc} alt="" className="h-full w-full object-cover"/>
                                            : <><UserProfileAvatar fullName={profile?.full_name}/></>}
                                    </div>
                                </div>
                                <div className="min-w-0">
                                    <h2 className=" font-display text-2xl font-bold text-slate-900">{profile?.full_name || user?.full_name || 'Joueur QuizNiger'}</h2>
                                    <p className="text-sm font-bold text-qn-terracotta">@{profile?.username || user?.user_name || 'joueur'}</p>
                                    <p className={`text-xs font-semibold flex gap-2 items-cente text-slate-500 mt-1.5`}>
                                        <span
                                            className="font-bold text-black ">Memebre depuis :</span> {formatDate(user?.member_since)}
                                    </p>
                                    {isAuthenticated && profile && (
                                        <div className={` flex gap-2 items-center mt-2`}>
                                            <p className={`text-xs font-semibold flex items-center gap-2 px-3 py-2 rounded-full break-words ${profile?.email_verified ? 'text-emerald-700 bg-emerald-100 ' : 'text-amber-700 bg-amber-100'}`}>
                                                {profile?.email_verified ? <BadgeCheck size={12}/> : <BadgeX size={12}/>}
                                                {profile?.email_verified ? 'Adresse e-mail vérifiée' : 'Adresse e-mail non  vérifier'}
                                            </p>

                                        </div>

                                    )}
                                </div>
                            </div>
                            {profile?.team && (
                                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-amber-100 text-sm font-black text-amber-800">
                                        {profile.team.team_picture
                                            ? <img src={profile.team.team_picture} alt="" className="h-full w-full object-cover" />
                                            : (profile.team.team_name || 'QN').slice(0, 2).toUpperCase()}
                                    </div>
                                    <p className="text-sm text-slate-600">Membre de <Link to={`/teams/${profile.team.slug}`} className="font-bold text-qn-oasis hover:underline">{profile.team.team_name}</Link></p>
                                </div>
                            )}
                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="rounded-2xl bg-amber-50 p-4">
                                    <Trophy size={18} className="mb-2 text-amber-600"/>
                                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Meilleur
                                        score <InfoTip text="Ton record sur une seule partie terminée."/></p>
                                    <p className="font-display text-2xl font-bold"><AnimatedNumber value={displayedScore}/>  <small className="text-[9px] sm:text-[10px] text-slate-400">pts</small></p>
                                </div>
                                <div className="rounded-2xl bg-emerald-50 p-4">
                                    <Award size={18} className="mb-2 text-emerald-700"/>
                                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Score total <InfoTip text="La somme des scores de toutes tes parties terminées."/></p>
                                    <p className="font-display text-2xl font-bold"><AnimatedNumber value={displayedCareerScore} suffix=" pts" /></p>
                                </div>
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <User size={18} className="mb-2 text-slate-700"/>
                                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Niveau</p>
                                    <p className="font-display text-2xl font-bold"><AnimatedNumber value={profile?.level || 1} /></p>
                                </div>
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <Award size={18} className="mb-2 text-emerald-700"/>
                                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">XP cumulés <InfoTip text="Le total d'expérience gagné. Les XP font progresser ton niveau et déterminent le classement."/></p>
                                    <p className="font-display text-2xl font-bold"><AnimatedNumber value={profile?.total_exp ?? 0} /></p>
                                </div>
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <Gamepad2 size={18} className="mb-2 text-emerald-700"/>
                                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Parties terminées</p>
                                    <p className="font-display text-2xl font-bold"><AnimatedNumber value={profile?.total_play || 0} /></p>
                                </div>
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <BowArrow size={18} className="mb-2 text-emerald-700"/>
                                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Partie(s) parfaite(s)</p>
                                    <p className="font-display text-2xl font-bold">{profile?.first_try_win || 0}</p>
                                </div>
                            </div>
                            {isAuthenticated && (
                                <div className="mt-4">
                                    <div className="mb-1 flex flex-wrap justify-between gap-2 text-xs font-semibold text-slate-600">
                                        <span>Expérience</span><span>{profile?.current_exp} / {profile?.target_exp} XP</span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                        <motion.div
                                            initial={{width: 0}}
                                            animate={{width: `${Math.min(100, (profile?.current_exp / profile?.target_exp) * 100)}%`}}
                                            transition={{type: "spring", bounce: 0, duration: 0.4}}
                                            className="h-full rounded-full bg-qn-oasis"/>
                                    </div>
                                </div>
                            )}
                            <div className="flex flex-wrap items-center gap-2 mt-5">
                                <Link to="/communaute"
                                      className="btn btn-3d-green  inline-flex w-full sm:w-auto justify-center  items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800">
                                    <Users size={16}/> Explorer la communauté
                                </Link>
                                <Link to={`/u/${user?.username}`}
                                      className="btn btn-3d-white w-full sm:w-auto text-center rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold">Voir
                                    le profil public</Link>
                            </div>
                        </article>

                          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="mb-4 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                                    <button type="button" onClick={() => setActiveTab('informations')}
                                            className={`rounded-lg px-3 py-2 text-xs font-bold transition-all ${activeTab === 'informations' ? 'bg-white shadow' : ''}`}>Informations
                                    </button>
                                    <button type="button" onClick={() => setActiveTab('parametres')}
                                            className={`rounded-lg px-3 py-2 text-xs font-bold  transition-all ${activeTab === 'parametres' ? 'bg-emerald-600 text-white shadow' : ''}`}>Paramètres du compte
                                    </button>
                                </div>
                            </div>

                        {activeTab === 'informations' ? <>
                            {isAuthenticated && profile ? (
                                <>
                                <form onSubmit={handleSave}
                                      className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                                    <h2 className="font-display text-xl font-bold">Modifier mes informations</h2>
                                    <label className="block text-sm font-bold text-slate-700">
                                        Nom complet
                                        <input value={form.full_name}
                                               onChange={(event) => setForm({...form, full_name: event.target.value})}
                                               required
                                               className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5"/>
                                    </label>

                                    <label className="block text-sm font-bold text-slate-700">
                                        Pays
                                        <input value={form.country} onChange={(event) => setForm({
                                            ...form,
                                            country: event.target.value
                                        })}  placeholder="Niger"
                                               className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5"/>
                                    </label>
                                    {/*<CustomSelect id="first-currency"*/}
                                    {/*  options={countries}*/}
                                    {/*  value={form.country}*/}
                                    {/*   onChange={(event) => setForm({*/}
                                    {/*        ...form,*/}
                                    {/*        country: event.target.value*/}
                                    {/*    })}*/}
                                    {/*/>*/}
                                    <label className="block text-sm font-bold text-slate-700">
                                        Bio
                                        <textarea value={form.bio}
                                                  onChange={(event) => setForm({...form, bio: event.target.value})}
                                                  rows={3}
                                                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5"/>
                                    </label>
                                    {/* Sélecteur d'Avatars culturels */}
                                    <div className="pt-2 text-left">
                                        <label
                                            className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                                            Choisis ton avatar
                                        </label>
                                        <div className="flex items-center gap-3 flex-wrap">
                                            {visibleAvatars.map((av) => {
                                                const isSelected = form.avatar === av.slug;
                                                return (
                                                    <button
                                                        key={av.slug}
                                                        type="button"
                                                        onClick={() => {
                                                            setForm((current) => ({...current, avatar: av.slug}));
                                                            setProfilePicture(null);
                                                            setPreviewUrl(null);
                                                            setPendingPictureRemoval(Boolean(profile?.profile_picture));
                                                            playButtonClick();
                                                        }}
                                                        className={`relative w-14 h-14 rounded-2xl p-1 transition-all cursor-pointer border-2 ${
                                                            isSelected
                                                                ? "border-qn-sungold bg-amber-50 shadow-md scale-105"
                                                                : "border-slate-200 bg-slate-50 hover:border-slate-300"
                                                        }`}
                                                        title={av.name}
                                                        aria-label={`Choisir l’avatar ${av.name}`}
                                                        aria-pressed={isSelected}
                                                    >
                                                        <img
                                                            src={`/characters/avatars/${av.slug}.svg`}
                                                            alt={av.name}
                                                            className="w-full h-full object-cover rounded-xl"
                                                        />
                                                        {isSelected && (
                                                            <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-qn-sungold text-white flex items-center justify-center text-[10px] shadow-xs">
                                                                ✓
                                                            </div>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                            <button
                                                type="button"
                                                onClick={() => setShowAllAvatars((current) => !current)}
                                                className="w-14 h-14 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 font-bold text-xs flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer"
                                                aria-expanded={showAllAvatars}
                                            >
                                                {showAllAvatars ? "Moins" : "+6"}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex  items-center gap-3 mt-3">

                                        <div
                                            className="w-24 h-24 rounded-full shrink-0  overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center shadow-sm">
                                            {previewUrl ? (
                                                <img
                                                    src={previewUrl}
                                                    alt="Aperçu de la photo sélectionnée"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : pendingPictureRemoval && form.avatar ? (
                                                <img
                                                    src={`/characters/avatars/${form.avatar}.svg`}
                                                    alt="Aperçu de l'avatar sélectionné"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center text-slate-400 p-1 text-center">
                                                    {pendingPictureRemoval ? 'Photo à retirer' : 'PHOTO'}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <label
                                                className="flex flex-col items-center justify-center p-1 md:p-3 border-2 border-dashed border-slate-300 hover:border-amber-500 rounded-lg
                                                cursor-pointer bg-white transition-colors ">
                                                <Upload className="w-4 h-4 text-amber-600 mb-1"/>
                                                <span className="text-xs font-semibold text-slate-700">'Choisir une image sur votre PC'</span>
                                                <span
                                                    className="text-[10px] text-slate-400">PNG, JPG, WebP jusqu'à 5 Mo</span>
                                                <input
                                                    onChange={handleProfilePictureChange}
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    disabled={saving}
                                                />
                                            </label>
                                            {profilePicture && (
                                                <p className="text-[10px] mt-2 text-black">Sélection en attente : <span className="text-slate-400">{profilePicture.name}</span></p>
                                            )}
                                            {profilePicture && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setProfilePicture(null);
                                                        setPreviewUrl(null);
                                                        setPendingPictureRemoval(false);
                                                    }}
                                                    className="text-[11px] text-rose-600 p-1.5 rounded-sm hover:bg-rose-400/25 transition-all mt-1 font-medium cursor-pointer"
                                                >
                                                    Annuler la sélection
                                                </button>
                                            )}

                                        </div>
                                    </div>
                                   <div className="flex flex-wrap items-center gap-2 mt-5">
                                        <button disabled={saving}
                                            className="w-full btn-3d-green rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-50">
                                        {saving ? 'Enregistrement…' : 'Enregistrer'}
                                    </button>
                                     {profile?.profile_picture && !pendingPictureRemoval && <button
                                                type="button"
                                                onClick={handleRemoveProfile}
                                                disabled={saving}
                                                className="w-full btn-3d-red rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-50"
                                            >
                                                Préparer la suppression de la photo
                                            </button>}
                                     {pendingPictureRemoval && <button
                                                type="button"
                                                onClick={() => {
                                                    setPendingPictureRemoval(false);
                                                    setForm((current) => ({...current, avatar: profile?.avatar || ''}));
                                                }}
                                                disabled={saving}
                                                className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold disabled:opacity-50"
                                            >
                                                Annuler la suppression
                                            </button>}
                                   </div>
                                </form>
                                </>
                            ) : (
                                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                                    <p className="text-sm text-slate-600">Ton profil invité est enregistré sur cet
                                        appareil. Crée un compte pour synchroniser ta progression.</p>
                                    <Link to="/inscription"
                                          className="mt-4 inline-block font-bold text-qn-terracotta underline">Créer un
                                        compte</Link>
                                </div>
                            )}
                        </> : <>

                            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-s">

                                <p className="text-xs font-black uppercase tracking-widest text-qn-coral">ZONE
                                    SENSIBLE</p>
                                <div
                                    className="rounded-3xl border border-amber-200 bg-amber-50 p-6 shadow-sm space-y-2">
                                    <p className="text-sx font-black uppercase tracking-widest text-qn-terracotta font-display">Réinitialiser
                                        ma progression</p>
                                    <p className="text-sm text-black">Ton compte et ton profil seront conservés, mais
                                        ton score, ton XP et tes statistiques reviendront à zéro.</p>
                                    <button type="button" onClick={() => {
                                        setAction('reset')
                                        setAccountActionModalOpen(true)
                                    }}
                                            className="btn-3d-gold rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm font-bold text-amber-800">Remettre
                                        mon score à zéro
                                    </button>
                                </div>
                                <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 shadow-sm space-y-2">
                                    <p className="text-sx font-black uppercase tracking-widest text-qn-terracotta font-display">Supprimer
                                        mon compte</p>
                                    <p className="text-sm text-black">Cette action supprime définitivement ton accès,
                                        ton profil public et toute ta progression.</p>
                                    <button type="button" onClick={() => {
                                        setAction('delete')
                                        setAccountActionModalOpen(true)
                                    }}
                                            className="btn-3d-red  rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-sm font-bold text-rose-700">
                                        {/*<Bin/>*/}
                                        Supprimer définltivement mon compte
                                    </button>
                                </div>
                            </div>
                        </>
                        }
                    </div>


                    {isAuthenticated && profile && (
                        <aside className="h-fit space-y-4">

                            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                                <h2 className="mb-4 font-display text-lg font-bold">Parties récentes</h2>
                                <div className="space-y-3">
                                    {history.slice(0, 8).map((game) => (
                                        <div key={game.id} className="border-t border-slate-100 pt-3">
                                            <p className="font-bold text-slate-800">{game.score} pts
                                                · {game.correct_answers}/10 bonnes réponses</p>
                                            <p className="mt-1 text-xs text-slate-500">{new Intl.DateTimeFormat('fr-FR', {dateStyle: 'medium'}).format(new Date(game.played_at))} ·
                                                +{game.experience_earned} EXP</p>
                                        </div>
                                    ))}
                                    {history.length === 0 &&
                                        <p className="text-sm text-slate-500">Tes parties terminées apparaîtront
                                            ici.</p>}
                                </div>
                            </div>
                        </aside>
                    )}
                </motion.div>
            )}
            {/* Modale d'abandon avec bouton sécurisé 3D vert */}
            <AccountActionModal
                action={action}
                isOpen={accountActionModalOpen}
                onValidate={handleValidate}
                onCancelQuit={() => setAccountActionModalOpen(false)}
                quitSound={playError}
                onBouttonClick={playButtonClick}
            />
        </section>
    );
}
