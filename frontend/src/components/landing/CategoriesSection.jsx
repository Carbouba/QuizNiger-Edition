import { ArrowRight, Compass, Landmark, Palette, Trees } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CategoriesSection() {
    const categories = [
        {
            title: "Histoire & patrimoine",
            count: "42 QUESTIONS",
            description: "Des empires précoloniaux aux figures marquantes de l'indépendance nationale.",
            bg: "bg-qn-terracotta text-white",
            icon: Landmark,
            accent: "bg-orange-600/50 text-orange-200",
            tagColor: "text-orange-200"
        },
        {
            title: "Géographie du Niger",
            count: "38 QUESTIONS",
            description: "Le fleuve Niger, le majestueux massif de l'Aïr, le Ténéré et les 8 régions.",
            bg: "bg-[#FEF3C7] text-amber-950 border border-amber-200",
            icon: Compass,
            accent: "bg-amber-200/60 text-amber-800",
            tagColor: "text-amber-800"
        },
        {
            title: "Culture & traditions",
            count: "54 QUESTIONS",
            description: "Gastronomie (Kilishi, Koko), fêtes traditionnelles (Cure Salée, Bianou) et artisanat.",
            bg: "bg-[#047857] text-white",
            icon: Palette,
            accent: "bg-emerald-800/60 text-emerald-200",
            tagColor: "text-emerald-200"
        },
        {
            title: "Nature & territoires",
            count: "31 QUESTIONS",
            description: "La faune sahélienne, la réserve du W, les girafes de Kouré et les oasis légendaires.",
            bg: "bg-qn-sahelnight text-white border border-slate-800",
            icon: Trees,
            accent: "bg-slate-800 text-slate-300",
            tagColor: "text-slate-400"
        }
    ];

    return (
        <section id="categories" className="py-20 bg-slate-50/60 border-t border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* En-tête de section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
                    <div>
                        <span className="text-xs font-black tracking-widest text-qn-terracotta uppercase block mb-2">
                            EXPLORER LES THÈMES
                        </span>
                        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900">
                            Quatre univers de questions
                        </h2>
                    </div>
                    <p className="text-slate-600 text-sm sm:text-base max-w-md">
                        Chaque partie pioche aléatoirement dans ces catégories pour vous surprendre à chaque session.
                    </p>
                </div>

                {/* Grille 2x2 des catégories */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {categories.map((cat, idx) => {
                        const Icon = cat.icon;
                        return (
                            <div
                                key={idx}
                                className={`rounded-3xl p-8 sm:p-10 flex flex-col justify-between min-h-[250px] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group ${cat.bg}`}
                            >
                                {/* Icône d'arrière-plan décorative */}
                                <div className="absolute -right-4 -bottom-4 opacity-15 pointer-events-none group-hover:scale-110 transition-transform">
                                    <Icon size={140} />
                                </div>

                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-6">
                                        <span className={`text-[11px] font-black tracking-widest uppercase ${cat.tagColor}`}>
                                            ✦ {cat.count}
                                        </span>
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.accent}`}>
                                            <Icon size={20} />
                                        </div>
                                    </div>

                                    <h3 className="font-display text-2xl sm:text-3xl font-bold mb-3 leading-tight">
                                        {cat.title}
                                    </h3>
                                    <p className="text-sm opacity-90 max-w-sm leading-relaxed mb-6">
                                        {cat.description}
                                    </p>
                                </div>

                                <div className="relative z-10 pt-2">
                                    <Link
                                        to="/quiz"
                                        className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider hover:translate-x-1 transition-transform"
                                    >
                                        <span>Tester cette catégorie</span>
                                        <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>

            </div>
        </section>
    );
}
