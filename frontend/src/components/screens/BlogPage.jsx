import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight, BookOpen } from 'lucide-react';
import FooterSection from '../landing/FooterSection.jsx';
import {useState} from "react";
import {motion} from "motion/react";

export default function BlogPage() {
    // const articles = [
    //     {
    //         id: 1,
    //         title: "La grande refonte : Pourquoi donner un nouveau visage à QuizNiger ?",
    //         summary: "Découvrez les coulisses de la nouvelle identité visuelle, inspirée de l'art du Sahel et de l'ergonomie des meilleurs jeux mobiles contemporains.",
    //         date: "22 Novembre 2026",
    //         readTime: "4 min",
    //         category: "Coulisses & Design",
    //         tagColor: "bg-orange-100 text-qn-terracotta border-orange-200",
    //         image: "/characters/full/amastan.svg",
    //         characterBg: "bg-gradient-to-br from-amber-100 to-orange-200"
    //     },
    //     {
    //         id: 2,
    //         title: "Les 10 personnages culturels : Rencontrez les nouveaux visages du jeu",
    //         summary: "D'Aïssata et Issoufou à Amastan et Hadiza, découvrez l'histoire et les parures traditionnelles qui ont inspiré notre casting d'avatars.",
    //         date: "18 Novembre 2026",
    //         readTime: "5 min",
    //         category: "Culture & Personnages",
    //         tagColor: "bg-emerald-100 text-qn-oasis border-emerald-200",
    //         image: "/characters/full/aissata.svg",
    //         characterBg: "bg-gradient-to-br from-emerald-100 to-teal-200"
    //     },
    //     {
    //         id: 3,
    //         title: "5 anecdotes fascinantes sur le Niger à connaître absolument pour briller",
    //         summary: "Du minaret d'Agadez aux secrets de préparation du Kilishi, voici les anecdotes incontournables pour décrocher le titre de Grand Maître.",
    //         date: "12 Novembre 2026",
    //         readTime: "3 min",
    //         category: "Astuces & Savoir",
    //         tagColor: "bg-amber-100 text-amber-900 border-amber-200",
    //         image: "/characters/full/hadiza.svg",
    //         characterBg: "bg-gradient-to-br from-amber-100 to-yellow-200"
    //     }
    // ];
    const [articles, setArticles] = useState([]);
    return (
        <div className="w-full min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
            
            {/* Bannière d'en-tête Blog */}
            <div className="bg-qn-sahelnight text-white py-16 sm:py-20 border-b border-slate-800 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mb-4">
                        Le Journal de QuizNiger
                    </h1>
                    <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                        Explorez les coulisses du jeu, les mises à jour et les récits passionnants sur les trésors culturels du Niger.
                    </p>
                </div>
            </div>

            {/* Contenu principal */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex-1 w-full">
                {articles.length !== 0 ? <>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {articles.map((art) => (
                        <article
                            key={art.id}
                            className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group"
                        >
                            {/* Vignette Illustration */}
                            <div className={`h-56 ${art.characterBg} flex items-center justify-center p-4 relative overflow-hidden`}>
                                <img
                                    src={art.image}
                                    alt={art.title}
                                    className="h-full object-contain object-bottom group-hover:scale-105 transition-transform duration-300 drop-shadow-md"
                                />
                                <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${art.tagColor}`}>
                                    {art.category}
                                </span>
                            </div>

                            {/* Contenu article */}
                            <div className="p-6 sm:p-7 flex flex-col justify-between flex-1">
                                <div>
                                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 mb-3">
                                        <span className="flex items-center gap-1.5">
                                            <Calendar size={13} /> {art.date}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Clock size={13} /> {art.readTime}
                                        </span>
                                    </div>

                                    <h2 className="font-display text-xl font-bold text-slate-900 group-hover:text-qn-terracotta transition-colors leading-snug mb-3">
                                        {art.title}
                                    </h2>

                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                                        {art.summary}
                                    </p>
                                </div>

                                <Link
                                    to={`/blog/${art.id === 1 ? 'fleuve-niger-bouleverse-culture' : art.id === 2 ? 'personnages-culturels' : 'niger-anecdotes'}`}
                                    className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-qn-terracotta group-hover:translate-x-1 transition-transform"
                                >
                                    <span>Lire l'article</span>
                                    <ArrowRight size={14} />
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
                </> : <p className="text-md text-black flex items-center justify-center">Aucun article publier pour l'instant</p>}

                {/* Encadré d'invitation au jeu */}
                <motion.div
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                    className="mt-16 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div>
                        <h3 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                            Envie de tester vos connaissances ?
                        </h3>
                        <p className="text-orange-100 text-sm max-w-lg leading-relaxed">
                            Mettez vos lectures en pratique en lançant une manche de 10 questions sur QuizNiger !
                        </p>
                    </div>
                    <Link
                        to="/quiz"
                        className="btn-3d-dark px-7 py-3.5 rounded-2xl font-display text-sm font-bold uppercase tracking-wider shrink-0 cursor-pointer shadow-md"
                    >
                        <span>Lancer une partie</span>
                    </Link>
                </motion.div>
            </main>

            <FooterSection />
        </div>
    );
}
