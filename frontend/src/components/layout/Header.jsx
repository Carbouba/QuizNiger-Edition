import {useEffect, useState} from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, Volume2, VolumeX, Menu, X, User, Sparkles, BookOpen, Layers, HelpCircle, Users, Trophy, LogIn, LogOut } from 'lucide-react';
import {getOwnProfile} from "../../services/social.js";
import {useAuth} from "../../context/AuthContext.jsx";
import UserProfileAvatar from "../ui/UserProfileAvatar.jsx";

export default function Header({  isMuted, toggleSound, onButtonClick, onLogout, isAuthenticated = false, isPlaying = false }) {
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profile, setProfile] = useState(null);
    const {user} = useAuth()
    const [profileError, setProfileError] = useState('');

    useEffect(() => {
        if (!isAuthenticated) return undefined;
        let active = true;
        getOwnProfile()
        .then((ownProfile) => {
            if (!active) return;
            console.log('profile:', ownProfile)
            setProfile(ownProfile);
        })
        .catch((requestError) => {
            if (active) {
                setProfileError(requestError.message || 'Impossible de charger le profil.');
            }
        })
        return () => {
            active = false;
        };
    }, [isAuthenticated, user]);

    // Si le joueur est en pleine partie (QuizScreen), masquer le header
    if (isPlaying) return null;

    const isLanding = location.pathname === '/';
    const isBlog = location.pathname === '/blog';
    const handleNavClick = () => {
        if (onButtonClick) onButtonClick();
        setMobileMenuOpen(false);
    };
    const avatarSrc = profile?.profile_picture || (profile?.avatar
        ? `/characters/avatars/${profile.avatar}.svg`
        : user?.avatar ? `/characters/avatars/${user.avatar}.svg` : null);


    return (
            <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-xs border-b border-slate-200/80 transition-all">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">

                {/* 1. Logo */}
                <Link
                    to="/"
                    onClick={handleNavClick}
                    className="flex items-center gap-2.5 group shrink-0"
                >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 shadow-sm flex items-center justify-center p-1.5 border border-amber-300">
                        <img
                            src="/brand-assets/logo/Icon.png"
                            alt="QuizNiger"
                            className="w-full h-full object-contain drop-shadow-xs"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-display text-xl font-bold tracking-tight text-slate-900 group-hover:text-qn-terracotta transition-colors leading-tight">
                            QuizNiger
                        </span>
                        <span className="text-[10px] font-extrabold tracking-widest text-qn-terracotta uppercase">
                            Édition
                        </span>
                    </div>
                </Link>

                {/* 2. Navigation Desktop */}
                <nav className="hidden xl:flex items-center gap-1.5 lg:gap-2">
                    {isLanding ? (
                        <>
                            {/*<a*/}
                            {/*    href="#categories"*/}
                            {/*    onClick={handleNavClick}*/}
                            {/*    className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5"*/}
                            {/*>*/}
                            {/*    <Layers size={14} className="text-qn-terracotta" />*/}
                            {/*    <span>Catégories</span>*/}
                            {/*</a>*/}
                            {/*<a*/}
                            {/*    href="#comment-jouer"*/}
                            {/*    onClick={handleNavClick}*/}
                            {/*    className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5"*/}
                            {/*>*/}
                            {/*    <HelpCircle size={14} className="text-qn-oasis" />*/}
                            {/*    <span>Comment jouer</span>*/}
                            {/*</a>*/}

                            <Link
                                to="/blog"
                                onClick={handleNavClick}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
                            >
                                <BookOpen size={14} className="text-slate-500" />
                                <span>Blog</span>
                            </Link>

                            <Link
                                to="/guide"
                                onClick={handleNavClick}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
                            >
                                <HelpCircle size={14} className="text-qn-oasis" />
                                <span>Guide du joueur</span>
                            </Link>
                              <a
                                href="#communaute"
                                onClick={handleNavClick}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
                            >
                                <Users size={14} className="text-qn-sungold" />
                                <span>Communauté</span>
                            </a>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/"
                                onClick={handleNavClick}
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                                    location.pathname === '/' ? 'text-qn-terracotta bg-orange-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                            >
                                <span>Accueil</span>
                            </Link>
                            {user && <>
                                <Link
                                    to="/quiz"
                                    onClick={handleNavClick}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                                        location.pathname === '/quiz' ? 'text-qn-oasis bg-emerald-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                    }`}
                                >
                                    <Sparkles size={14} className="text-qn-oasis" />
                                    <span>Quiz</span>
                                </Link>
                                <Link
                                    to="/moi"
                                    onClick={handleNavClick}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                                        location.pathname === '/moi' ? 'text-qn-terracotta bg-orange-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                    }`}
                                >
                                    <User size={14} className="text-qn-terracotta" />
                                    <span>Moi</span>
                                </Link>
                            </>}
                            <Link
                                to="/blog"
                                onClick={handleNavClick}
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                                    isBlog ? 'text-slate-900 bg-slate-100' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                            >
                                <BookOpen size={14} />
                                <span>Blog</span>
                            </Link>
                            <Link
                                to="/guide"
                                onClick={handleNavClick}
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                                    location.pathname === '/guide' ? 'text-qn-oasis bg-emerald-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                            >
                                <HelpCircle size={14} />
                                <span>Guide</span>
                            </Link>

                        </>
                    )}
                    <Link
                        to="/classement"
                        onClick={handleNavClick}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                            location.pathname.startsWith('/classement') ? 'text-qn-terracotta bg-orange-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                    >
                        <Trophy size={14} className="text-qn-terracotta" />
                        <span>Classement</span>
                    </Link>
                    {!isLanding && <Link
                        to="/communaute"
                        onClick={handleNavClick}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5
                        ${location.pathname.startsWith('/communaute') ? 'text-qn-sungold bg-orange-50 ' : ' text-slate-600 hover:text-slate-900 hover:bg-slate-100'}
                        `}
                    >
                        <Users size={14} className="text-qn-sungold" />
                        <span>Communauté</span>
                    </Link>}
                </nav>

                {/* 3. Actions Droite */}
                <div className="flex items-center gap-2 sm:gap-3">
                    {/* Toggle Son */}
                    {toggleSound && (
                        <button
                            onClick={toggleSound}
                            className="w-10 h-10 rounded-xl border border-slate-200 btn-3d-white bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
                            title={isMuted ? "Activer le son" : "Couper le son"}
                            aria-label={isMuted ? "Activer le son" : "Couper le son"}
                        >
                            {isMuted ? <VolumeX size={18} className="text-slate-400" /> : <Volume2 size={18} className="text-qn-oasis" />}
                        </button>
                    )}

                    {/* Capsule Utilisateur ou Bouton Jouer */}
                    {isLanding ? (
                        <>

                            {user && (
                                <Link
                                    to="/moi"
                                    onClick={handleNavClick}
                                    title={profileError}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-colors"
                                >
                                    <div className="w-7 h-7 rounded-full bg-qn-terracotta text-white font-bold text-xs flex items-center justify-center overflow-hidden border border-white">
                                        {avatarSrc
                                            ? <img src={avatarSrc} alt="" className="h-full w-full object-cover"/>
                                            : <UserProfileAvatar fullName={profile?.full_name}/>}
                                    </div>
                                    <span className="text-xs font-bold text-slate-800 hidden sm:inline">
                                        @{user?.username}
                                    </span>
                                    {profile?.level && (
                                        <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-black uppercase text-qn-terracotta">
                                            Niv. {profile.level}
                                        </span>
                                    )}
                                </Link>
                            )}
                        </>
                    ) : user && (
                        <Link
                            to="/moi"
                            onClick={handleNavClick}
                            title={profileError}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-colors"
                        >
                            <div className="w-7 h-7 rounded-full bg-qn-terracotta text-white font-bold text-xs flex items-center justify-center overflow-hidden border border-white">
                                {avatarSrc
                                    ? <img src={avatarSrc} alt="" className="h-full w-full object-cover"/>
                                    : <UserProfileAvatar fullName={profile?.full_name} CustomFontSize={'text-[10px]'}/>}
                            </div>
                            <span className="text-xs font-bold text-slate-800 hidden sm:inline">
                                @{user.username}
                            </span>
                            {profile?.level && (
                                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-black uppercase text-qn-terracotta">
                                    Niv. {profile.level}
                                </span>
                            )}
                        </Link>
                    )}
                    {isAuthenticated ? (
                        <button
                            type="button"
                            onClick={onLogout}
                            className="hidden sm:flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
                        >
                            <LogOut size={14} />
                            Déconnexion
                        </button>
                    ) : (
                        <Link
                            to="/connexion"
                            onClick={handleNavClick}
                            className="hidden sm:flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
                        >
                            <LogIn size={14} />
                            Connexion
                        </Link>
                    )}

                    {/* Bouton Hamburger Mobile */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="xl:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
                        aria-label="Menu"
                    >
                        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {/* Menu Déroulant Mobile */}
            {mobileMenuOpen && (
                <div className="xl:hidden border-t border-slate-200 bg-white/98 px-4 pt-3 pb-5 flex flex-col gap-2 shadow-lg animate-in fade-in slide-in-from-top-2">
                    {isLanding ? (
                        <>
                            <a
                                href="#categories"
                                onClick={handleNavClick}
                                className="px-3 py-2.5 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2.5"
                            >
                                <Layers size={16} className="text-qn-terracotta" />
                                <span>Catégories</span>
                            </a>
                            <a
                                href="#comment-jouer"
                                onClick={handleNavClick}
                                className="px-3 py-2.5 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2.5"
                            >
                                <HelpCircle size={16} className="text-qn-oasis" />
                                <span>Comment jouer</span>
                            </a>
                            <a
                                href="#communaute"
                                onClick={handleNavClick}
                                className="px-3 py-2.5 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2.5"
                            >
                                <Users size={16} className="text-qn-sungold" />
                                <span>Communauté</span>
                            </a>
                            <Link
                                to="/blog"
                                onClick={handleNavClick}
                                className="px-3 py-2.5 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2.5"
                            >
                                <BookOpen size={16} className="text-slate-500" />
                                <span>Blog d'actualités</span>
                            </Link>
                            <Link
                                to="/guide"
                                onClick={handleNavClick}
                                className="px-3 py-2.5 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2.5"
                            >
                                <HelpCircle size={16} className="text-qn-oasis" />
                                <span>Guide du joueur</span>
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/blog"
                                onClick={handleNavClick}
                                className="px-3 py-2.5 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100"
                            >
                                <span>Blog</span>
                            </Link>
                            <Link
                                to="/guide"
                                onClick={handleNavClick}
                                className="px-3 py-2.5 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100"
                            >
                                <span>Guide du joueur</span>
                            </Link>
                        </>
                    )}
                    <Link
                        to="/classement"
                        onClick={handleNavClick}
                        className={`px-3 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 ${
                            location.pathname.startsWith('/classement') ? 'bg-orange-50 text-qn-terracotta' : 'text-slate-700 hover:bg-slate-100'
                        }`}
                    >
                        <Trophy size={16} />
                        <span>Classement</span>
                    </Link>
                    {!isLanding && <Link
                        to="/communaute"
                        onClick={handleNavClick}
                        className={`px-3 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 ${
                            location.pathname.startsWith('/communaute') ? 'bg-orange-50 text-qn-terracotta' : 'text-slate-700 hover:bg-slate-100'
                        }`}
                    >
                        <Users size={16} />
                        <span>Communauté</span>
                    </Link>}
                    {isAuthenticated ? (
                        <button
                            type="button"
                            onClick={() => {
                                handleNavClick();
                                onLogout?.();
                            }}
                            className="px-3 py-2.5 rounded-xl text-left font-bold text-sm text-slate-700 hover:bg-slate-100"
                        >
                            Déconnexion
                        </button>
                    ) : (
                        <Link
                            to="/connexion"
                            onClick={handleNavClick}
                            className="px-3 py-2.5 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100"
                        >
                            Connexion / Inscription
                        </Link>
                    )}
                </div>
            )}
        </header>
    );
}
