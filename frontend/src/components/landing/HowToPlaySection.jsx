import { Check, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import {motion} from 'motion/react'

export default function HowToPlaySection() {
    return (
        <section id="comment-jouer" className="py-24 bg-[#FFF8EC] border-t border-amber-200/70 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                    
                    {/* Colonne gauche : Carte visuelle avec badges d'étapes */}
                    <div className="lg:col-span-6 flex justify-center order-2 lg:order-1">
                        <div className="relative w-full p-6 flex items-center justify-center ">
                            <img src="/brand-assets/Ecrans%20mobile/Mobile%20screen%20for%20HowToPlay%20section.png"
                            className="max-w-xl w-md md:w-full"
                                 alt=""/>

                            {/* Puces d'étapes flottantes */}
                            <motion.div
                                animate={{y: [0, 8, 0]}}
                                transition={{repeat: Infinity, duration: 3, ease: 'easeInOut', delay: 1}}
                                className="absolute  -left-2 top-10 md:left-10 md:top-15 z-20 bg-white/95 backdrop-blur-xs py-2 px-3.5 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2.5 -rotate-6">
                                <span className="w-6 h-6 rounded-lg bg-qn-terracotta text-white font-display font-bold text-xs flex items-center justify-center">
                                    01
                                </span>
                                <span className="text-[11px] font-bold text-slate-800 leading-tight text-left">
                                    Choisis <br />ton défi
                                </span>
                            </motion.div>

                            <motion.div
                                animate={{y: [0, 6, 0]}}
                                transition={{repeat: Infinity, duration: 3, ease: 'easeInOut', delay: 1}}
                                className="absolute -right-2 top-1/2 md:-right-5 md:top-1/2   -translate-y-1/2 z-20 bg-white/95 backdrop-blur-xs py-2 px-3.5 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2.5 rotate-6">
                                <span className="w-6 h-6 rounded-lg bg-qn-oasis text-white font-display font-bold text-xs flex items-center justify-center">
                                    02
                                </span>
                                <span className="text-[11px] font-bold text-slate-800 leading-tight text-left">
                                    Réponds & <br />apprends
                                </span>
                            </motion.div>

                            <motion.div
                            animate={{y: [0, -6, 0]}}
                            transition={{repeat: Infinity, duration: 2, ease: 'easeInOut', delay: .90}}
                                className="absolute left-6 bottom-15 md:left-20 md:bottom-20 z-20 bg-white/95 backdrop-blur-xs py-2 px-3.5 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2.5 rotate-3">
                                <span className="w-6 h-6 rounded-lg bg-qn-sahelnight text-white font-display font-bold text-xs flex items-center justify-center">
                                    03
                                </span>
                                <span className="text-[11px] font-bold text-slate-800 leading-tight text-left">
                                    Bats ton <br />record
                                </span>
                            </motion.div>

                        </div>
                    </div>

                    {/* Colonne droite : Texte & Avantages */}
                    <div className="lg:col-span-6 text-center lg:text-left order-1 lg:order-2">
                        <span className="text-xs font-black tracking-widest text-qn-terracotta uppercase block mb-3">
                            3 MINUTES POUR BRILLER
                        </span>
                        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight mb-6">
                            Simple à jouer. <br />
                            <span className="text-qn-terracotta">Difficile à quitter.</span>
                        </h2>
                        <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
                            Pas de compte bancaire, pas de tutoriel assommant ni de règles compliquées. Tu lances une partie, tu testes tes connaissances et tu repars avec de nouvelles anecdotes fascinantes.
                        </p>

                        <ul className="space-y-4 mb-10 text-left max-w-md mx-auto lg:mx-0">
                            <li className="flex items-center gap-3 font-bold text-slate-800 text-sm">
                                <div className="w-6 h-6 rounded-full bg-qn-oasis text-white flex items-center justify-center shrink-0">
                                    <Check size={14} />
                                </div>
                                <span>Accessible instantanément sur smartphone et ordinateur</span>
                            </li>
                            <li className="flex items-center gap-3 font-bold text-slate-800 text-sm">
                                <div className="w-6 h-6 rounded-full bg-qn-oasis text-white flex items-center justify-center shrink-0">
                                    <Check size={14} />
                                </div>
                                <span>De nouvelles questions ajoutées régulièrement</span>
                            </li>
                            <li className="flex items-center gap-3 font-bold text-slate-800 text-sm">
                                <div className="w-6 h-6 rounded-full bg-qn-oasis text-white flex items-center justify-center shrink-0">
                                    <Check size={14} />
                                </div>
                                <span>100% gratuit, ludique et ouvert à toute la diaspora</span>
                            </li>
                        </ul>

                        <Link
                            to="/quiz"
                            className="btn-3d-green inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-display text-base font-bold uppercase tracking-wider shadow-md cursor-pointer"
                        >
                            <Play fill="currentColor" size={16} />
                            <span>Essayer maintenant</span>
                        </Link>
                    </div>

                </div>
            </div>
        </section>
    );
}
