import React from 'react';
import {motion} from 'motion/react';
import {RotateCcw, Award, CheckCircle} from 'lucide-react';
import Buttons from "../ui/Buttons.jsx";

export default function ResultScreen({
                                         finalScore,
                                         hintsRemaining,
                                         highScore,
                                         onRestart,
                                         user,
                                         correctQuestions,
                                         totalQuestions, onBouttonClick
                                     }) {
    const gotBonus = hintsRemaining === 3
    const hasBattleScore = finalScore >= highScore

    const handleRestart = () => {
        onBouttonClick()
        onRestart()
    }

    return (
        <motion.div
            key="finished"
            initial={{opacity: 0, scale: 0.98}}
            animate={{opacity: 1, scale: 1}}
            className=" p-8 md:p-10 text-center max-w-lg mx-auto w-full"
        >
            {/*<div*/}
            {/*    className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">*/}
            {/*    <Award size={32}/>*/}
            {/*</div>*/}

            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight mb-1">
                Partie terminée !
            </h2>

            <p className="text-slate-500 text-sm font-medium mb-6">
                Voici le récapitulatif de votre performance
            </p>

            {hasBattleScore ? (
                    <>
                        <motion.div
                            key='celebrate'
                            initial={{opacity: 0, y: 25}}
                            animate={{opacity: 1, y: 0}}
                            transition={{duration: .3}}
                            className="flex items-center justify-center mb-8">
                            <motion.span
                                key="span1"
                                initial={{scale: 0}}
                                animate={{scale: 1.2}}
                                transition={{duration: 1,
                                    repeat: Infinity,
                                    scale: {type: "spring", visualDuration: 0.8, bounce: 0.5}}}
                                className="sm:text-9xl text-8xl translate-x-10">🎉
                            </motion.span>
                            <motion.span
                                key='span2'
                                initial={{scale: 0}}
                                animate={{scale: 1.2}}
                                transition={{duration: 1,
                                repeat: Infinity,
                                    scale: {type: "spring", visualDuration: 0.4, bounce: 0.5}}}
                                className="sm:text-9xl text-8xl -rotate-90 -translate-x-10">🎉
                            </motion.span>
                        </motion.div>
                        <motion.h2
                            key="h2"
                            initial={{opacity: 0, y: 10, scale: .90}}
                            animate={{opacity: 1, y: 0, scale: 1}}
                            transition={{duration: .3}}
                            className="text-2xl md:text-3xl text-slate-900 tracking-tight mb-8">
                            Bravo <span className="font-black "> @{user.user_name}</span>, <br/>vous avez battu votre record
                            !
                        </motion.h2>
                    </>
                ) :
                (
                    <>
                        <motion.div
                            key='celebrate'
                            initial={{opacity: 0, y: 25}}
                            animate={{opacity: 1, y: 0}}
                            transition={{duration: .3}}
                            className="flex items-center justify-center mb-8">
                            <motion.span
                                key="span1"
                                initial={{scale: 0, rotate: -20}}
                                animate={{scale: 1.2, rotate: 0}}
                                transition={{duration: 2, scale: {type: "spring", visualDuration: 0.8, bounce: 0.5}}}
                                className="sm:text-9xl text-8xl">👍
                            </motion.span>
                        </motion.div>
                        <motion.h2
                            key="h2"
                            initial={{opacity: 0, y: 10, scale: .90}}
                            animate={{opacity: 1, y: 0, scale: 1}}
                            transition={{duration: .3}}
                            className="text-xl md:text-2xl text-slate-900 tracking-tight mb-8">
                            Bon échauffement <span className="font-black "> @{user.user_name}</span>, <br/>réessayer pour tenter de battre votre record !
                        </motion.h2>
                    </>
                )
            }

            {/* Badge Bonus Zéro Indice */}
            {gotBonus && (
                <motion.div
                    initial={{opacity: 0, scale: .80}}
                    animate={{opacity: 1, scale: 1}}
                    transition={{duration: .50, scale: {type: "spring", visualDuration: 0.4, bounce: 0.5}}}
                    className="mb-6 md:p-3.5 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs md:text-sm font-bold flex items-center justify-center gap-2"
                >
                    <CheckCircle size={18} className="text-emerald-600 shrink-0"/>
                    <span>🎁 BONUS +2 PTS : AUCUN INDICE UTILISÉ !</span>
                </motion.div>
            )}

            {/* Cartes de statistiques  */}
            <div className="grid grid-cols-3 gap-3 mb-8">
                <div className="p-4 bg-slate-50 flex flex-col items-center border border-slate-200/80 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Votre score
          </span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900">
            {finalScore}
          </span>
                </div>

                <div className="p-4 bg-slate-50 flex flex-col items-center border border-slate-200/80 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Questions correct
          </span>
                    <span className="text-2xl md:text-3xl font-black text-slate-700">
            {correctQuestions}/{totalQuestions}
          </span>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Record
          </span>
                    <span className="text-2xl flex flex-col items-center md:text-3xl font-black text-blue-600">
            {highScore}
          </span>
                </div>
            </div>

            {/* Bouton Rejouer */}
            <button
                onClick={handleRestart}
                className="w-full sm:py-4.5 py-3 px-3 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white rounded-2xl sm:text-base text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
                <RotateCcw size={18}/>
                <span>Recommencer une partie</span>
            </button>
        </motion.div>
    );
}
