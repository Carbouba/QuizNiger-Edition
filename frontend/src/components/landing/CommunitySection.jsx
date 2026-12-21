import {Play, Sparkles, Star, Users} from 'lucide-react';
import {Link} from "react-router-dom";
import {useEffect, useState} from "react";
import {listLeaderboard, listReviews} from "../../services/social.js";

export default function CommunitySection() {
    const testimonials = [
        {
            stars: 5,
            text: "« J'ai appris plus de choses passionnantes sur Agadez en trois minutes qu'en une soirée entière de recherches. Et j'ai immédiatement rejoué pour battre mon score ! »",
            author: "Amina M.",
            location: "Niamey · 14 pts",
            avatar: "aissata",
            initials: "AM",
            isFeatured: false
        },
        {
            stars: 5,
            text: "« Enfin un jeu web soigné et moderne qui célèbre le Niger avec fierté, authenticité et une ergonomie au top. Bravo pour cette belle initiative ! »",
            author: "Ibrahim B.",
            location: "Paris · 12 pts",
            avatar: "boubacar",
            initials: "IB",
            isFeatured: true
        },
        {
            stars: 5,
            text: "« Les questions sont stimulantes sans être frustrantes. On s'amuse désormais en famille chaque week-end pour voir qui est le vrai Grand Maître. »",
            author: "Hadiza A.",
            location: "Maradi · 13 pts",
            avatar: "hadiza",
            initials: "HA",
            isFeatured: false
        }
    ];

    const stats = [
        { value: "2 000+", label: "Joueurs curieux" },
        { value: "165+", label: "Questions & anecdotes" },
        { value: "4,9 / 5", label: "Note des joueurs" },
        { value: "3 min", label: "Durée moyenne" }
    ];

    const [reviews, setReviews] = useState([]);

    useEffect(() => {
    const loadReviews = async () => {
        try {
            const data = await listReviews();

            setReviews(
                Array.isArray(data) ? data :
                Array.isArray(data?.results) ? data.results : []
            );
        } catch (error) {
            console.error("Erreur chargement des avis :", error);
            setReviews([]);
        }
    };

    loadReviews();
}, []);

    return (
        <section id="communaute" className="py-20 bg-white border-t border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* En-tête de section */}
                <div className="max-w-3xl mx-auto text-center mb-16">
                    <span className="text-xs font-black tracking-widest text-qn-terracotta uppercase block mb-3">
                        LA COMMUNAUTÉ QUI RAYONNE
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                        Ils ont relevé le défi.
                    </h2>
                </div>

                {/* Grille des témoignages */}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch mb-20">
                    {reviews.slice(0, 3).map((t, idx) => {
                        const isFeatured = idx + 1 === 2
                        return (
                            <div
                            key={idx}
                            className={`p-8 rounded-3xl flex flex-col justify-between transition-all duration-300 relative ${
                                isFeatured
                                    ? "bg-qn-sahelnight text-white shadow-2xl md:-translate-y-3 border-2 border-slate-700"
                                    : "bg-slate-50 border border-slate-200/80 text-slate-800 hover:shadow-lg"
                            }`}
                        >
                            <div>
                                <div className="flex items-center gap-1 text-amber-400 mb-6">
                                    {[...Array(t.rating)].map((_, i) => (
                                        <Star key={i} size={16} fill="currentColor" />
                                    ))}
                                    {/*{t.isFeatured && (*/}
                                    {/*    <span className="ml-auto flex items-center gap-1 text-qn-sungold text-xs font-bold uppercase tracking-wider">*/}
                                    {/*        <Sparkles size={14} /> Coup de cœur*/}
                                    {/*    </span>*/}
                                    {/*)}*/}
                                </div>

                                <p className={`text-sm sm:text-base leading-relaxed mb-8 ${isFeatured ? 'text-slate-200' : 'text-slate-700'}`}>
                                    {t.content}
                                </p>
                            </div>

                            <div className="flex items-center gap-3 pt-4 border-t border-slate-200/20">
                                <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm border-2`}>
                                       {t?.profil_picture
                                        ? <img src={t?.profil_picture} alt="" className="h-full w-full rounded-full object-cover"   onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}/>
                                        : <span className="font-display text-2xl font-bold text-qn-terracotta">{(t?.username || t?.username || 'QN').slice(0, 2).toUpperCase()}</span>}
                                </div>
                                <div className="flex flex-col justify-start">
                                    <span>{t.username}</span>
                                    <h4 className="font-display font-bold text-sm leading-tight -mt-0.5">
                                        @{t.username}
                                    </h4>
                                    <span className={`text-xs ${isFeatured ? 'text-slate-400' : 'text-slate-500'}`}>
                                        {t.location}
                                    </span>
                                </div>
                            </div>
                        </div>
                        )
                    })}
                </div>

                {/* Bannière de statistiques communautaires */}
                <div className="p-8 sm:p-10 rounded-3xl bg-[#FFF8EC] border border-amber-200/80 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center shadow-xs">
                    {stats.map((s, idx) => (
                        <div key={idx} className="flex flex-col items-center">
                            <span className="font-display text-3xl sm:text-4xl font-bold text-qn-terracotta mb-1">
                                {s.value}
                            </span>
                            <span className="text-xs font-black uppercase tracking-wider text-amber-800">
                                {s.label}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-center mx-auto text-center mt-8">
                    {/*<Link to="/communaute" className="inline-flex items-center gap-2 rounded-xl text-white px-4 py-2.5 text-sm font-bold bg-qn-terracotta">*/}
                    {/*    <Users size={16}/> Explorer la communauté*/}
                    {/*</Link>*/}
                    <Link
                        to="/communaute"
                        className="btn-3d-gold px-4 py-2.5 rounded-2xl font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-3 cursor-pointer shadow-md group"
                    >
                        <Users  fill="currentColor" size={18} className="group-hover:scale-110 transition-transform"/> Explorer la communauté
                    </Link>
                </div>

            </div>
        </section>
    );
}
