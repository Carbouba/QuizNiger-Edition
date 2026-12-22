import {useEffect, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {
    ArrowRight,
    Lightbulb,
    Play,
    Sparkles,
    Sun,
    Target,
    TriangleAlert,
    Trophy,
    UserPlus,
} from 'lucide-react';
import {Link} from 'react-router-dom';
import {getOwnProfile} from '../../services/social.js';

function getDisplayError(error) {
    const data = error.response?.data;
    if (typeof data?.detail === 'string') return data.detail;
    return error.message || 'Impossible de charger ton profil.';
}

export default function StartScreen({
    highScore = 0,
    onStart,
    user,
    intro,
    onBouttonClick,
    isAnonymous,
    isLoading = false,
    errorMessage = '',
    isAuthenticated = false,
}) {
    const [profile, setProfile] = useState(null);
    const [profileError, setProfileError] = useState('');
    const prefersReducedMotion = useReducedMotion();

    useEffect(() => {
        if (intro) intro();
    }, [intro]);

    useEffect(() => {
        if (!isAuthenticated) return undefined;
        let active = true;
        getOwnProfile()
            .then((ownProfile) => {
                if (active) setProfile(ownProfile);
            })
            .catch((requestError) => {
                if (active) setProfileError(getDisplayError(requestError));
            });
        return () => {
            active = false;
        };
    }, [isAuthenticated]);

    const handleClick = () => {
        if (onBouttonClick) onBouttonClick();
        if (onStart) onStart();
    };

    const username = user?.user_name || 'Explorateur';
    const level = profile?.level || 1;
    const bestScore = profile?.best_score ?? highScore ?? 0;
    const avatar = profile?.avatar || user?.avatar;
    const avatarSrc = profile?.profile_picture
        || (avatar ? `/characters/full/${avatar}.svg` : null);

    return (
        <motion.main
            key="start"
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 8}}
            transition={{duration: 0.3}}
            className="w-full flex-1 overflow-hidden bg-[#FDFBF6]"
        >
            <div className="mx-auto grid min-h-[calc(100vh-72px)] w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-12">
                <div className="z-10 flex flex-col justify-center lg:col-span-7">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.24em] text-qn-terracotta sm:text-sm">
                        Le défi du jour
                    </p>

                    <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.08] tracking-tight text-qn-sahelnight sm:text-5xl lg:text-6xl xl:text-7xl">
                        Sannu <span className="text-qn-oasis">@{profile?.username || "Joueur"} </span> !
                        <br />
                        Prêt(e) pour le défi ?
                    </h1>

                    <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base sm:leading-8 lg:text-lg">
                        Teste tes connaissances et pars à la découverte des trésors du Niger et de l’Afrique de l’Ouest.
                    </p>

                    {profileError && (
                        <p role="status" className="mt-4 max-w-xl rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                            Le profil n’a pas pu être chargé : {profileError}
                        </p>
                    )}
                    {errorMessage && (
                        <p role="alert" className="mt-4 max-w-xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
                            {errorMessage}
                        </p>
                    )}

                    <div className="mt-8 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                        <div className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-qn-terracotta">
                                <Target size={26}/>
                            </span>
                            <span>
                                <span className="block font-display text-base font-bold text-qn-sahelnight sm:text-lg">10 Questions</span>
                                <span className="mt-1 block text-xs text-slate-400">Un défi rapide</span>
                            </span>
                        </div>
                        <div className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-qn-terracotta">
                                <Lightbulb size={26}/>
                            </span>
                            <span>
                                <span className="block font-display text-base font-bold text-qn-sahelnight sm:text-lg">3 Indices</span>
                                <span className="mt-1 block text-xs text-slate-400">3 indices maximum · −30 pts par indice</span>
                            </span>
                        </div>
                    </div>

                    <Link to="/guide" className="mt-4 inline-flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-100">
                        <Lightbulb size={17}/>
                        Nouveau sur QuizNiger ? Découvrir les règles du jeu
                    </Link>

                    {!user && (
                        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-600 bg-qn-terracotta/10 p-4 rounded-xl">
                            <TriangleAlert size={16} className="text-amber-600"/>
                            <span>Mode invité : ta progression n’est pas synchronisée.</span>
                            <Link to="/inscription" className="inline-flex items-center gap-1 font-bold text-qn-terracotta hover:underline">
                                <UserPlus size={15}/> Créer un compte
                            </Link>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleClick}
                        disabled={isLoading}
                        className="btn-3d-green mt-7 flex w-full max-w-2xl items-center justify-center gap-3 rounded-2xl px-6 py-5 font-display text-base font-bold uppercase tracking-wide text-white shadow-lg transition disabled:cursor-wait disabled:opacity-60 sm:mt-9 sm:py-6 sm:text-lg"
                    >
                        {isLoading
                            ? <span>Chargement des questions…</span>
                            : <>
                                <Play size={20} fill="currentColor"/>
                                <span>Commencer la partie</span>
                                <ArrowRight size={20} className="ml-1"/>
                            </>}
                    </button>
                </div>

                <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
                    <div className="relative mx-auto h-[430px] w-full max-w-[390px] overflow-hidden rounded-t-[12rem] rounded-b-[2.5rem] bg-gradient-to-b from-amber-100 via-amber-200 to-amber-300 shadow-sm sm:h-[520px] sm:max-w-[440px] lg:h-[min(72vh,680px)] lg:max-w-[500px]">
                        <div className="absolute inset-x-0 top-0 h-3/4 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.28),transparent_58%)]"/>

                        <Sun
                            aria-hidden="true"
                            className="absolute right-[18%] top-[12%] h-16 w-16 text-amber-500 sm:h-20 sm:w-20"
                            strokeWidth={2.5}
                        />
                        <Sparkles
                            aria-hidden="true"
                            className="absolute left-[12%] top-[27%] h-7 w-7 text-amber-700"
                        />

                        {/*<motion.div*/}
                        {/*animate={{y: [0, 6, 0]}}*/}
                        {/*transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut", delay: 1 }}*/}
                        {/*    className="absolute left-[7%] top-[10%] z-20 flex items-center gap-3 rounded-3xl border border-amber-300 bg-[#FFFDF4] px-3 py-3 shadow-[0_6px_0_rgba(180,120,0,0.16)] sm:left-[8%] sm:px-4 sm:py-4">*/}
                        {/*    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white sm:h-14 sm:w-14">*/}
                        {/*        <Trophy size={26}/>*/}
                        {/*    </span>*/}
                        {/*    <span>*/}
                        {/*        <span className="block text-[9px] font-semibold uppercase text-amber-800 sm:text-[10px]">Record actuel</span>*/}
                        {/*        <span className="block font-display text-xl font-bold leading-tight text-amber-800 sm:text-2xl">*/}
                        {/*            {bestScore} pts*/}
                        {/*        </span>*/}
                        {/*    </span>*/}
                        {/*</motion.div>*/}

                        {avatarSrc ? (
                            <div className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-50">
                                <motion.img
                                    src={avatarSrc}
                                    alt={`Personnage du profil ${username}`}
                                    className="absolute inset-x-0 bottom-[7%] z-10 mx-auto h-[77%] w-[84%] border-10 border-amber-100 rounded-full object-cover object-bottom drop-shadow-[0_16px_18px_rgba(90,55,20,0.18)]"
                                    animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                />
                            </div>

                        ) : (
                            <motion.div className="absolute inset-x-0 bottom-[14%] z-10 mx-auto flex h-48 w-48 items-center justify-center rounded-full border-10 border-white bg-[#9A562E] shadow-[0_0_0_5px_rgba(255,255,255,0.55),0_12px_30px_rgba(90,55,20,0.2)] sm:h-56 sm:w-56">
                                <span className="text-6xl font-bold text-white">{username.slice(0, 1).toUpperCase()}</span>
                            </motion.div>
                        )}

                        <svg
                            aria-hidden="true"
                            viewBox="0 0 500 150"
                            preserveAspectRatio="none"
                            className="absolute inset-x-0 bottom-0 z-10 h-[22%] w-full"
                        >
                            <path d="M0 42 C95 4 175 28 260 40 C350 53 425 28 500 58 L500 150 L0 150 Z" fill="#F05A0A"/>
                            <path d="M0 102 C90 64 165 83 255 75 C350 65 427 65 500 98 L500 150 L0 150 Z" fill="#C84308"/>
                        </svg>

                        <span className="absolute bottom-[18%] left-1/2 z-20 -translate-x-1/2 rounded-full border-[3px] border-white bg-qn-sahelnight px-4 py-1.5 font-display text-xs font-bold text-white shadow-lg">
                            NIV. {level}
                        </span>
                    </div>
                </div>
            </div>
        </motion.main>
    );
}
