import { Link } from 'react-router-dom';
import { Play, ArrowRight, Sparkles, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import {listLeaderboard} from "../../services/social.js";
import {useEffect, useState} from "react";

export default function HeroSection({ onPlayClick }) {
     const [topPlayers, setTopPlayer] = useState([]);

    useEffect(() => {
     const loadGamers = async () => {
         try {
             const data = await listLeaderboard()
             setTopPlayer(data)
             console.log(data)
         }catch (requestError) {
                console.log(requestError);
            }
     }
     loadGamers()
    }, []);

    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FFF8EC] to-[#F1FAF6] pt-12 pb-20 md:py-24 border-b border-amber-100">
            {/* Décorations solaires d'arrière-plan */}
            <div className="absolute top-10 right-1/2 translate-x-1/2 md:translate-x-0 md:right-12 w-96 h-96 rounded-full bg-gradient-to-br from-amber-300/25 to-orange-400/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 left-10 w-72 h-72 rounded-full bg-emerald-400/15 blur-2xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                    
                    {/* Colonne gauche : Contenu */}
                    <div className="lg:col-span-7 text-center lg:text-left flex flex-col items-center lg:items-start">


                        {/* Titre principal */}
                        <motion.h1
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-6"
                        >
                            Connais-tu vraiment <br className="hidden sm:inline" />
                            <span className="text-qn-terracotta relative inline-block">
                                le Niger ?
                                <svg className="absolute -bottom-2 left-0 w-full h-3 text-qn-terracotta/30" viewBox="0 0 100 20" preserveAspectRatio="none">
                                    <path d="M0 10 Q 50 20 100 10" stroke="currentColor" strokeWidth="4" fill="none" />
                                </svg>
                            </span>
                        </motion.h1>

                        {/* Description */}
                        <motion.p
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed mb-8"
                        >
                            Défie tes connaissances, découvre des histoires étonnantes et deviens incollable sur le patrimoine, la culture et la géographie du Niger et d'Afrique de l'Ouest.
                        </motion.p>

                        {/* Actions */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-10"
                        >
                            <Link
                                to="/quiz"
                                onClick={onPlayClick}
                                className="btn-3d-green w-full sm:w-auto px-8 py-4 rounded-2xl font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-3 cursor-pointer shadow-md group"
                            >
                                <Play fill="currentColor" size={18} className="group-hover:scale-110 transition-transform" />
                                <span>Lancer le défi</span>
                            </Link>

                            <a
                                href="#comment-jouer"
                                className="btn-3d-white w-full sm:w-auto  px-8 py-4 rounded-2xl text-slate-700 hover:text-slate-900 font-bold text-sm flex items-center gap-2 justify-center hover:bg-white/80 transition-all cursor-pointer"
                            >
                                <span>Voir comment ça marche</span>
                                <ArrowRight size={16} className="text-qn-terracotta" />
                            </a>
                        </motion.div>

                        {/* Social proof */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="flex items-center gap-4 pt-4 border-t border-amber-200/60 w-full justify-center lg:justify-start"
                        >
                            <div className="flex -space-x-2.5">
                                {topPlayers
                                ?
                                    topPlayers.slice(0, 4).map((player, i) => (
                                        player?.profile_picture
                                        ? <img src={player?.profile_picture} alt="" className="w-10 h-10 rounded-full border-2 border-qn-terracotta  bg-amber-100 object-cover shadow-2xs"/>
                                        : <span className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-qn-terracotta  shadow-2xs font-display text-xl font-bold text-qn-terracotta bg-white">{(player?.full_name || player?.user_name || 'QN').slice(0, 2).toUpperCase()}</span>
                                    ))
                                : <>
                                        <img src="/characters/avatars/issoufou.svg" alt="Joueur" className="w-10 h-10 rounded-full border-2 border-white bg-amber-100 object-cover shadow-2xs" />
                                <img src="/characters/avatars/hadiza.svg" alt="Joueur" className="w-10 h-10 rounded-full border-2 border-white bg-emerald-100 object-cover shadow-2xs" />
                                <img src="/characters/avatars/amastan.svg" alt="Joueur" className="w-10 h-10 rounded-full border-2 border-white bg-blue-100 object-cover shadow-2xs" />
                                    </>}
                                <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-900 text-white font-bold text-xs flex items-center justify-center shadow-2xs">
                                    +2k
                                </div>
                            </div>
                            <div className="text-left">
                                <div className="flex items-center gap-1.5 text-amber-500 text-sm font-black">
                                    <span>4,9</span>
                                    <span>★★★★★</span>
                                </div>
                                <p className="text-xs text-slate-500 font-semibold">
                                    Déjà adopté par 2 000+ passionnés
                                </p>
                            </div>
                        </motion.div>
                    </div>

                    {/* Colonne droite : Mockup Visuel Téléphone 3D */}
                    <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 1}}
                        className="lg:col-span-5 flex justify-center relative">


                                <img src="/brand-assets/HeroBanner.png" alt="" className="h-auto w-full max-w-[25rem]" onError={(e) => { e.currentTarget.style.display = 'none'; }} />

                        {/* Badge Flottant : Record 14 pts */}
                        <motion.div
                            animate={{ y: [0, -6, 0] }}
                            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                            className="hidden absolute -left-3 top-16 z-20 bg-white/95 backdrop-blur-xs p-3 rounded-2xl shadow-xl border border-amber-200 lg:flex items-center gap-3 -rotate-6"
                        >
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-white flex items-center justify-center shadow-xs">
                                <Trophy size={18} />
                            </div>
                            <div className="text-left">
                                <span className="text-[9px] font-extrabold uppercase text-amber-700 block tracking-wider">Record</span>
                                <span className="font-display text-base font-bold text-slate-900 leading-none">14 pts</span>
                            </div>
                        </motion.div>

                        {/* Badge Flottant : Bonus +2 pts */}
                        <motion.div
                            animate={{ y: [0, 6, 0] }}
                            transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut", delay: 1 }}
                            className="hidden absolute -right-3 bottom-14 z-20 bg-qn-oasis text-white p-3 rounded-2xl shadow-xl border-2 border-white lg:flex items-center gap-2.5 rotate-6"
                        >
                            <Sparkles size={16} className="text-amber-200" />
                            <div className="text-left">
                                <span className="text-[8px] font-extrabold uppercase text-emerald-100 block tracking-wider">Bonus</span>
                                <span className="font-display text-sm font-bold leading-none">+2 pts</span>
                            </div>
                        </motion.div>

                    </motion.div>

                </div>
            </div>
        </section>
    );
}
