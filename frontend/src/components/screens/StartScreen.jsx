
import { motion } from 'motion/react';
import {Play, Trophy, Sparkles, Volume2, X, ArrowLeftFromLineIcon, CheckCircle, User} from 'lucide-react';
import {Link} from "react-router-dom";

export default function StartScreen({ highScore, onStart, onQuit, user, intro, onBouttonClick }) {
    intro()
    const handleClick = () => {
        onBouttonClick();
        onStart()
    }
    return (
            <motion.div
                key="start"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="p-7 md:p-10 text-center max-w-2xl mx-auto w-full"
            >
                {/* Badge rond épuré */}
                {/*<div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-6">*/}
                {/*    <Trophy size={32} />*/}
                {/*</div>*/}

                {/*<div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full text-slate-600 text-xs font-bold uppercase tracking-wider mb-3">*/}
                {/*    <Sparkles size={12} className="text-amber-500" />*/}
                {/*    <span>Édition Niger</span>*/}
                {/*</div>*/}

                {/* 1. Barre supérieure : Quitter*/}
                {/*<div className="flex items-center justify-between pb-4 border-b border-slate-300 mb-6">*/}
                {/*    <Link*/}
                {/*        to='/new-profile'*/}
                {/*        onClick={() => onBouttonClick()}*/}
                {/*        className="py-1.5 px-3 group bg-brand-green hover:bg-brand-green-hover active:scale-98 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2 shadow-sm hover:shadow-md"*/}
                {/*    >*/}
                {/*        <ArrowLeftFromLineIcon size={20} className="transition-all group-hover:-translate-x-1" />*/}
                {/*        <span>Créer mon profil</span>*/}
                {/*    </Link>*/}
                {/*    <Link*/}
                {/*        to='/profil'*/}
                {/*        onClick={() => onBouttonClick()}*/}
                {/*        className="py-1.5 px-3  hover:bg-slate-100 active:scale-98 text-black rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"*/}
                {/*    >*/}
                {/*        <User size={20}/>*/}
                {/*        <span>Mon profil</span>*/}
                {/*    </Link>*/}
                {/*</div>*/}

                {/*<h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight mb-3">*/}
                {/*    Quiz<span className="text-brand-orange">Niger</span> Édition*/}
                {/*</h1>*/}
                <h2 className="text-3xl text-center md:text-4xl font-black text-slate-900 tracking-tight mb-1">
                    👋 Sannu <span className="text-brand-orange">@{user?.user_name.toLowerCase()}</span>
                </h2>
                <p className="text-slate-500 text-xs md:text-sm font-medium mb-8">
                    Testez vos connaissances sur des sujets variés :
                    <br/>Culture, géographie & patrimoine de l'Afrique de l'Ouest
                </p>

                {/* Carte Record */}
                <div className="bg-brand-orange/5 border border-brand-orange/80 rounded-2xl p-4 mb-8 flex items-center justify-between px-6">
                    <div className="text-left">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Record actuel
          </span>
                        <span className="text-xs text-slate-600 font-semibold">Meilleur score enregistré</span>
                    </div>
                    <div className="text-3xl font-black text-slate900">
                        {highScore} <span className="text-xs font-bold text-slate-400">pts</span>
                    </div>
                </div>

                {/* Règles rapides */}
                <div className="grid grid-cols-2 gap-3 mb-8 text-left">
                    <div className="p-3 bg-white border border-slate-200 rounded-xl">
                        <span className="text-xs font-bold text-slate-800 block">🎯 10 Questions</span>
                        <span className="text-[11px] text-slate-500">Tirées au sort</span>
                    </div>
                    <div className="p-3 bg-white border border-slate-200 rounded-xl">
                        <span className="text-xs font-bold text-slate-800 block">💡 3 Indices</span>
                        <span className="text-[11px] text-slate-500">+2 pts de bonus si aucun indice n'est utilisé</span>
                    </div>
                </div>

                <div className="w-full flex flex-col items-start gap-3 p-3 bg-white border border-slate-200 rounded-xl mb-8">
                    <span className="text-xs font-bold text-slate-800 block mb-2">🎮 Comment jouer</span>
                    <div className="flex items-center justify-center gap-2"><CheckCircle  className="w-3 h-3 md:w-4 md:h-4 font-bold text-base text-slate-900"/> <span className="text-[11px] text-slate-500 ">Cliquez sur « Commencer la partie ». Dix questions tirées au sort vous seront posées.</span></div>
                    <div className="flex items-center justify-center gap-2"><CheckCircle className="w-3 h-3 md:w-4 md:h-4  font-bold text-base text-slate-900"/> <span className="text-[11px] text-slate-500 ">Tapez votre réponse, puis appuyez sur Entrée ou sur « Valider ».</span></div>
                    <div className="flex items-center justify-center gap-2"><CheckCircle  className="w-3 h-3 md:w-4 md:h-4  font-bold text-base text-slate-900"/> <span className="text-[11px] text-slate-500 ">Une bonne réponse rapporte 1,5 point. Une mauvaise en retire 1.</span></div>
                    <div className="flex items-center justify-center gap-2"><CheckCircle className="w-3 h-3 md:w-4 md:h-4  font-bold text-base text-slate-900"/> <span className="text-[11px] text-slate-500 ">Battez le record - Votre score est enregistré s'il dépasse le record actuel.</span></div>

                </div>

                {/* Bouton Lancer */}
                <button
                    onClick={handleClick}
                    className="w-full py-4.5 group bg-brand-orange hover:bg-brand-orange-hover active:scale-98 text-white rounded-2xl text-base font-bold uppercase tracking-wider transition-all hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-4 shadow-sm hover:shadow-md"
                >
                    <Play fill="currentColor" size={18} className="transition-all group-hover:scale-[1.5] " />
                    <span>Commencer la partie</span>
                </button>
            </motion.div>
    );
}
