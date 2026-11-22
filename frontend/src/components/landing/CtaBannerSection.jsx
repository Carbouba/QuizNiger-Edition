import { Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CtaBannerSection() {
    return (
        <section className="py-20 bg-qn-terracotta text-white relative overflow-hidden">
            {/* Décoration rayons de soleil d'arrière-plan */}
            <div className="absolute top-0 right-0 w-96 h-96 opacity-15 pointer-events-none">
                <svg viewBox="0 0 200 200" fill="none" className="w-full h-full text-white">
                    <circle cx="100" cy="100" r="40" fill="currentColor" />
                    {[...Array(12)].map((_, i) => (
                        <line
                            key={i}
                            x1="100"
                            y1="100"
                            x2={100 + 90 * Math.cos((i * Math.PI) / 6)}
                            y2={100 + 90 * Math.sin((i * Math.PI) / 6)}
                            stroke="currentColor"
                            strokeWidth="5"
                            strokeLinecap="round"
                        />
                    ))}
                </svg>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    
                    {/* Texte & Bouton */}
                    <div className="lg:col-span-8 text-center lg:text-left">
                        <span className="text-xs font-black tracking-widest text-amber-200 uppercase block mb-3">
                            À TOI DE JOUER
                        </span>
                        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight mb-4">
                            Prêt à faire <br />
                            <span className="text-amber-200">rayonner ton savoir ?</span>
                        </h2>
                        <p className="text-base sm:text-lg text-orange-100 max-w-xl mb-8 leading-relaxed">
                            Dix questions sélectionnées au hasard te séparent peut-être du titre suprême de Grand Maître du Niger.
                        </p>

                        <div>
                            <Link
                                to="/quiz"
                                className="btn-3d-dark inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-display text-base font-bold uppercase tracking-wider cursor-pointer shadow-xl hover:scale-105 transition-transform"
                            >
                                <Play fill="currentColor" size={16} />
                                <span>Lancer mon premier défi</span>
                            </Link>
                        </div>
                    </div>

                    {/* Mascotte / Badge niveau droite */}
                    <div className="lg:col-span-4 flex justify-center">
                        <div className="relative">
                            <div className=" flex items-center justify-center overflow-hidden">
                                <img
                                    src="/brand-assets/hero-concept-v1.png"
                                    alt="Mascotte QuizNiger"
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                    }}
                                />
                            </div>

                            {/* Badge Niveau */}
                            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-qn-sahelnight text-white font-display text-xs font-bold px-4 py-1.5 rounded-full border-2 border-white shadow-lg flex items-center gap-1.5 whitespace-nowrap">
                                <Sparkles size={13} className="text-qn-sungold" />
                                <span>NIV. 8</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
