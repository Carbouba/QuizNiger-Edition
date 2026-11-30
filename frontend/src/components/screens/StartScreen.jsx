import {useEffect, useState} from 'react';
import { motion } from 'motion/react';
import {
    Play,
    Trophy,
    Target,
    Lightbulb,
    TriangleAlert,
    UserPlus
} from 'lucide-react';
import {Link} from "react-router-dom";
import {getOwnProfile} from "../../services/social.js";

export default function StartScreen({
    highScore,
    onStart,
    user,
    intro,
    onBouttonClick,
    isAnonymous,
    isLoading = false,
    errorMessage = '',
    isAuthenticated
}) {
    useEffect(() => {
        if (intro) intro();
    }, [intro]);

    const handleClick = () => {
        if (onBouttonClick) onBouttonClick();
        if (onStart) onStart();
    };

    const [profile, setProfile] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) return undefined;
        let active = true;
        Promise.all([getOwnProfile()])
        .then(([ownProfile]) => {
            if (!active) return;
            setProfile(ownProfile);
        })
        .catch((requestError) => {
            console.log(requestError)
        })
        return () => {
            active = false;
        };
    }, [isAuthenticated]);

    const avatarSrc = profile?.profile_picture || (profile?.avatar
        ? `/characters/avatars/${profile?.avatar}.svg`
        : user?.avatar ? `/characters/avatars/${user.avatar}.svg` : null);
    console.log(avatarSrc)

    return (
        <motion.div
            key="start"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md mx-auto py-6 px-4 flex flex-col items-center text-center"
        >
            {/* 1. Avatar du Joueur au centre */}
            <div className="relative mb-4 mt-2">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-qn-terracotta bg-white p-1 shadow-lg flex items-center justify-center overflow-hidden">
                        {avatarSrc
                            ? <img src={avatarSrc} alt="" className="h-full w-full object-cover"/>
                            : <span className="font-display text-2xl font-bold text-qn-terracotta">{(profile?.full_name || user?.user_name || 'QN').slice(0, 2).toUpperCase()}</span>}

                </div>
            </div>

            {/* 2. Tag & Titres */}
            <span className="text-[10px] font-black uppercase tracking-widest text-qn-terracotta mb-2 block">
                LE DÉFI DU JOUR
            </span>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight mb-2">
                Sannu <span className="text-qn-oasis">@{user?.user_name || "joueur"}</span> ! <br />
                Prêt pour le défi ?
            </h1>

            <p className="text-xs sm:text-sm text-slate-500 mb-8 max-w-xs">
                Pars à la découverte des trésors, de la culture et de la géographie du Niger.
            </p>

            {/* 3. Carte Record Actuel */}
            <div className="w-full bg-[#FFF8EC] border-2 border-amber-200/90 rounded-3xl p-5 mb-5 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-qn-sungold text-white flex items-center justify-center shadow-xs">
                        <Trophy size={24} />
                    </div>
                    <div className="text-left">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-800/70 block">
                            RECORD ACTUEL
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                            Meilleur score enregistré
                        </span>
                    </div>
                </div>

                <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    {profile?.best_score} <small className="text-xs font-sans text-slate-400">pts</small>
                </div>
            </div>

            {isAnonymous === true &&  <div
                className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2 animate-shake mb-5">
                <div className="flex items-center gap-2">
                    <TriangleAlert/>
                    <span>Mode anonyme · Votre score repart à 0 après chaque partie et n'est pas enregistré.</span>
                </div>
                <Link
                to="/connexion"
                    className="p-3 rounded-2xl bg-rose-200/50  hover:bg-rose-200/70  border-r-rose-800 text-rose-800 flex items-center gap-1"><UserPlus/> Créer un compte</Link>
            </div>}

            {errorMessage && (
                <p role="alert" className="w-full mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">
                    {errorMessage}
                </p>
            )}

            {/* 4. Cartes règles rapides (10 questions & 3 indices) */}
            <div className="grid grid-cols-2 gap-3.5 w-full mb-8">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col items-center text-center">
                    <div className="w-8 h-8 rounded-xl bg-orange-100 text-qn-terracotta flex items-center justify-center mb-2">
                        <Target size={16} />
                    </div>
                    <span className="font-display font-bold text-sm text-slate-800 block">
                        10 questions
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold">
                        Un défi rapide
                    </span>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col items-center text-center">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-qn-sungold flex items-center justify-center mb-2">
                        <Lightbulb size={16} />
                    </div>
                    <span className="font-display font-bold text-sm text-slate-800 block">
                        3 indices
                    </span>
                    <span className="text-[10px] text-qn-oasis font-bold">
                        Bonus +2 sans indice
                    </span>
                </div>
            </div>

            {/* 5. Bouton Principal "Commencer la partie" */}
            <button
                onClick={handleClick}
                disabled={isLoading}
                className="btn-3d-green w-full py-4.5 rounded-2xl font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-3 cursor-pointer shadow-md group disabled:cursor-wait disabled:opacity-60"
            >
                <Play fill="currentColor" size={18} className="group-hover:scale-110 transition-transform" />
                <span>{isLoading ? 'Chargement des questions…' : 'Commencer la partie'}</span>
            </button>
        </motion.div>
    );
}
