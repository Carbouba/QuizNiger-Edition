import { motion } from 'motion/react';
import {RotateCcw, Trophy, CheckCircle, Flame, ListChecks, Sparkles, TriangleAlert, UserPlus} from 'lucide-react';
import { Link } from 'react-router-dom';
import {useEffect, useState} from "react";
import {getOwnProfile, listGameHistory} from "../../services/social.js";
import {useAuth} from "../../context/AuthContext.jsx";

export default function ResultScreen({
    finalScore,
    hintsRemaining,
    highScore,
    onRestart,
    correctQuestions,
    totalQuestions,
    onBouttonClick,
    previousScore,
    isAnonymous
}) {
    const gotBonus = hintsRemaining === 3;
    const hasBeatenRecord = finalScore > (previousScore ?? 0);
    const {user, isAuthenticated} = useAuth()
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) return undefined;
        let active = true;
        Promise.all([getOwnProfile(), listGameHistory()])
        .then((ownProfile) => {
            if (!active) return;
            setProfile(ownProfile);
        })
        .catch((requestError) => {
            console.error(requestError)
        })
        return () => {
            active = false;
        };
    }, [isAuthenticated]);

    const handleRestart = () => {
        if (typeof onBouttonClick === 'function') onBouttonClick();
        onRestart();
    };

    // Attribution d'un rang / titre selon le score
    const ratio = totalQuestions > 0 ? correctQuestions / totalQuestions : 0;
    let rankTitle = "Initié du Sahel";
    let rankSubtitle = "Continue de t'entraîner pour gravir les échelons !";
    if (ratio >= 0.9) {
        rankTitle = "Grand Maître du Niger";
        rankSubtitle = "Performance légendaire digne des plus grands sages !";
    } else if (ratio >= 0.7) {
        rankTitle = "Savant du Fleuve";
        rankSubtitle = "Une maîtrise impressionnante de la culture nigérienne !";
    } else if (ratio >= 0.5) {
        rankTitle = "Explorateur Aguerri";
        rankSubtitle = "Très bon score ! Encore un effort pour le sans-faute.";
    }

    return (
        <motion.div
            key="finished"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 select-none"
        >
            <div className="grid grid-cols-1 md:grid-cols-[0.8fr_1.35fr] items-center gap-8 md:gap-12">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="text-center md:text-left"
                >
                    <p className="text-[11px] font-black uppercase tracking-[0.16em] text-qn-terracotta mb-3">
                        Bravo, @{user?.username || 'Joueur'} !
                    </p>
                    <h2 className="font-display text-4xl sm:text-5xl md:text-[52px] leading-[1.08] font-black text-qn-sahelnight tracking-tight">
                        Partie
                        <br />
                        terminée !
                    </h2>
                    <p className="font-display text-base sm:text-lg font-bold text-qn-terracotta mt-2 mb-7">
                        {rankTitle}
                    </p>

                    <motion.div
                        initial={{ scale: 0, rotate: -18 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", bounce: 0.5, duration: 0.7, delay: 0.1 }}
                        className="relative mx-auto md:mx-0 w-28 h-28 sm:w-32 sm:h-32"
                    >
                        <div className="absolute inset-0 rounded-[30px] bg-qn-sungold border-4 border-white shadow-[0_8px_0_#C2410C,0_14px_24px_rgba(245,158,11,0.28)] flex items-center justify-center text-white">
                            <Trophy size={58} strokeWidth={2.2} />
                        </div>
                        <Sparkles className="absolute -right-5 -top-3 text-qn-terracotta" size={28} fill="currentColor" />
                        {hasBeatenRecord && (
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.35 }}
                                className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-qn-coral text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1"
                            >
                                <Flame size={11} className="fill-current" />
                                Nouveau record
                            </motion.div>
                        )}
                    </motion.div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="rounded-[24px] border-2 border-qn-sungold bg-white p-4 sm:p-5 shadow-[0_8px_0_#F59E0B,0_16px_28px_rgba(15,23,42,0.09)]"
                >
                    <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4">
                        <div className="min-h-28 sm:min-h-32 p-3 sm:p-4 bg-[#F0FDFB] rounded-2xl border border-qn-oasis/20 flex flex-col items-center justify-center">
                            <span className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-wide mb-2">
                                Score final
                            </span>
                            <span className="font-display text-2xl sm:text-3xl font-black text-qn-oasis">
                                {finalScore} <small className="text-[9px] sm:text-[10px] text-slate-400">pts</small>
                            </span>
                        </div>

                        <div className="min-h-28 sm:min-h-32 p-3 sm:p-4 bg-[#F8FAFC] rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
                            <span className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-wide mb-2">
                                Bonnes réponses
                            </span>
                            <span className="font-display text-2xl sm:text-3xl font-black text-slate-700">
                                {correctQuestions}/{totalQuestions}
                            </span>
                        </div>

                        <div className="min-h-28 sm:min-h-32 p-3 sm:p-4 bg-[#FAF8FF] rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
                            <span className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-wide mb-2">
                                Record
                            </span>
                            <span className="font-display text-2xl sm:text-3xl font-black text-qn-sahelnight">
                                {profile?.best_score || 0} <small className="text-[9px] sm:text-[10px] text-slate-400">pts</small>
                            </span>
                        </div>
                    </div>

                    {gotBonus ? (
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="mb-4 min-h-16 px-4 rounded-2xl bg-qn-oasis-dark text-white flex items-center gap-3 shadow-[0_5px_0_#065F46]"
                        >
                            <div className="w-9 h-9 shrink-0 rounded-xl bg-qn-sungold text-qn-sahelnight flex items-center justify-center">
                                <Sparkles size={20} fill="currentColor" />
                            </div>
                            <div className="text-left">
                                <p className="text-[10px] sm:text-xs font-black uppercase">Bonus +2 points</p>
                                <p className="text-[9px] sm:text-[10px] text-emerald-100">Aucun indice utilisé</p>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="mb-4 min-h-16 px-4 rounded-2xl bg-slate-100 text-slate-500 flex items-center gap-3">
                            <CheckCircle size={20} />
                            <p className="text-[10px] sm:text-xs font-black uppercase">Partie terminée</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-[1.15fr_1fr] gap-3">
                        <button
                            type="button"
                            onClick={handleRestart}
                            className="btn-3d-green min-h-14 px-4 rounded-2xl flex items-center justify-center gap-2 text-[11px] sm:text-xs font-black uppercase cursor-pointer"
                        >
                            <RotateCcw size={17} strokeWidth={2.5} />
                            <span>Rejouer une partie</span>
                        </button>

                        <Link
                            to="/moi"
                            className="btn-3d-white min-h-14 px-4 rounded-2xl flex items-center justify-center gap-2 text-[10px] sm:text-[11px] font-black uppercase text-slate-700 cursor-pointer"
                        >
                            <ListChecks size={16} />
                            <span>Voir le récapitulatif</span>
                        </Link>
                    </div>
                    {isAnonymous &&  <div
                        className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2 animate-shake mt-3">
                        <div className="flex items-center gap-2">
                            <TriangleAlert/>
                            <span>Mode anonyme · Votre score repart à 0 après chaque partie et n'est pas enregistré.</span>
                        </div>
                        <Link
                            to="/register"
                            className="p-3 rounded-2xl bg-rose-200/50  hover:bg-rose-200/70  border-r-rose-800 text-rose-800 flex items-center gap-1"><UserPlus/> Créer un compte</Link>
                    </div>}
                </motion.div>

            </div>
        </motion.div>
    );
}
