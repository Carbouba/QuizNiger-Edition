import { Link } from 'react-router-dom';

export default function FooterSection() {
    return (
        <footer className="bg-qn-sahelnight text-white pt-16 pb-12 border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
                    
                    {/* Colonne Marque */}
                    <div className="md:col-span-5 flex flex-col items-start">
                        <Link to="/" className="flex items-center gap-2.5 mb-4 group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center p-1.5 border border-amber-300">
                                <img src="/brand-assets/logo/Icon.svg" alt="QuizNiger" className="w-full h-full object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                            </div>
                            <span className="font-display text-2xl font-bold tracking-tight text-white group-hover:text-qn-terracotta transition-colors">
                                QuizNiger <span className="text-qn-terracotta text-sm uppercase tracking-widest block font-sans font-extrabold">Édition</span>
                            </span>
                        </Link>
                        <p className="text-sm text-slate-400 max-w-sm leading-relaxed mb-6">
                            Le jeu éducatif qui célèbre les cultures, l'histoire et les trésors géographiques du Niger et de l'Afrique de l'Ouest, une question à la fois.
                        </p>
                        <a
                            href="https://github.com/Carbouba"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transition hover:bg-white/20 w-10 h-10 flex items-center justify-center mt-6 p-2 rounded-xl border border-white/20"
                            aria-label="GitHub de Carbouba"
                        >
                            <img
                                src="/brand-assets/github.svg"
                                alt="GitHub"
                                className="w-5 h-5"
                            />
                        </a>
                    </div>

                    {/* Colonne Navigation */}
                    <div className="md:col-span-3">
                        <span className="text-[11px] font-black uppercase tracking-widest text-qn-sungold block mb-4">
                            EXPLORER
                        </span>
                        <ul className="space-y-2.5 text-sm font-semibold text-slate-400">
                            <li>
                                <a href="#categories" className="hover:text-white transition-colors">Catégories de questions</a>
                            </li>
                            <li>
                                <a href="#comment-jouer" className="hover:text-white transition-colors">Comment jouer</a>
                            </li>
                            <li>
                                <a href="#communaute" className="hover:text-white transition-colors">Communauté</a>
                            </li>
                            <li>
                                <Link to="/quiz" className="hover:text-qn-oasis transition-colors font-bold text-white">Lancer une partie</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Colonne À propos & Blog */}
                    <div className="md:col-span-4">
                        <span className="text-[11px] font-black uppercase tracking-widest text-qn-sungold block mb-4">
                            ACTUALITÉS & CONTACT
                        </span>
                        <ul className="space-y-2.5 text-sm font-semibold text-slate-400">
                            <li>
                                <Link to="/blog" className="hover:text-white transition-colors flex items-center gap-2">
                                    <span>Blog & Mises à jour</span>
                                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/20 text-emerald-300 font-bold">Nouveau</span>
                                </Link>
                            </li>
                            <li>
                                <Link to="/new-profile" className="hover:text-white transition-colors">Créer un profil joueur</Link>
                            </li>
                            <li>
                                <span className="text-slate-500">Contact : saniboubacar1992@gmail.com</span>
                            </li>
                        </ul>
                    </div>

                </div>

                {/* Bas de page Copyright */}
                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
                    <p>© 2026 QUIZNIGER ÉDITION</p>
                    <p className="tracking-wider">CONÇU AVEC PASSION & FIERTÉ PAR <a href="https://github.com/Carbouba" className="text-white underline">  Carbouba</a></p>
                </div>

            </div>
        </footer>
    );
}
