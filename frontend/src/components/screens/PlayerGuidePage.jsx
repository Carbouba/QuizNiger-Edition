import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft, ArrowRight, BookOpen, CheckCircle2, CircleHelp, Gamepad2,
    Lightbulb, Medal, ShieldCheck, Sparkles, Target, Trophy, Zap,
} from 'lucide-react';

const sections = [
    {
        id: 'play',
        title: 'Comment jouer ?',
        icon: Gamepad2,
        intro: 'Chaque partie est un défi de 10 questions tirées au hasard parmi les questions actives de QuizNiger.',
        items: [
            ['Réponds aux 10 questions', 'Les questions arrivent une par une. Selon la question, tu choisis une réponse ou tu saisis ta réponse.'],
            ['Utilise les indices avec prudence', 'Tu disposes de 3 indices maximum par partie. Chaque indice utilisé retire 30 points et empêche le bonus de fin de partie.'],
            ['Termine ta partie', 'Une partie abandonnée ne rapporte ni score enregistré, ni XP, ni bonus. Seules les parties terminées comptent dans ta progression.'],
        ],
    },
    {
        id: 'score',
        title: 'Comprendre le score',
        icon: Trophy,
        intro: 'Le score mesure ta performance dans une partie. Il est calculé par le serveur à partir de tes réponses et des bonus obtenus.',
        items: [
            ['Bonne réponse : +80 points', 'Chaque bonne réponse ajoute 80 points.'],
            ['Mauvaise réponse : −20 points', 'Une mauvaise réponse retire 20 points. Le score final ne peut pas être inférieur à zéro.'],
            ['Indice utilisé : −30 points', 'Chaque indice appliqué pour la première fois à une question retire 30 points. Tu peux utiliser au maximum 3 indices par partie.'],
            ['Série : +50 points', 'Chaque fois que tu atteins 3 bonnes réponses consécutives, tu gagnes 50 points supplémentaires. Le compteur repart à zéro après une mauvaise réponse. Une série de 6 bonnes réponses rapporte donc deux bonus de série.'],
            ['Bonus de fin : +200 points', 'Il est accordé uniquement si tu as répondu aux 10 questions, obtenu au moins 7 bonnes réponses et utilisé zéro indice.'],
            ['Exemple de score parfait : 1 150 points', '10 bonnes réponses = 800 points, 3 bonus de série = 150 points et le bonus de fin = 200 points. Le maximum actuel d’une partie de 10 questions est donc 1 150 points.'],
        ],
    },
    {
        id: 'progress',
        title: 'Progresser avec les XP',
        icon: Zap,
        intro: 'Les XP représentent ton expérience. Ils mesurent ta progression dans QuizNiger et déterminent ton niveau.',
        items: [
            ['Participation : +5 XP', 'Tu reçois 5 XP lorsque tu termines les 10 questions, quel que soit ton nombre de bonnes réponses.'],
            ['Série : +5 XP', 'Tu reçois ce bonus une seule fois si tu réalises au moins 3 bonnes réponses consécutives pendant une partie terminée.'],
            ['Bonus de fin : +35 XP', 'Comme le bonus de score, il exige les 10 questions terminées, au moins 7 bonnes réponses et aucun indice.'],
            ['Niveau du joueur', 'Tes XP font progresser ton niveau. Le premier seuil est de 100 XP, puis le seuil augmente de 150 XP à chaque niveau (250 XP au niveau 2, 400 XP au niveau 3). Le niveau décrit ton expérience globale : ce n’est pas un niveau de parcours qui débloque des séries de questions.'],
            ['Exemple de progression', 'Une partie parfaite sans indice peut rapporter jusqu’à 45 XP : 5 XP de participation, 5 XP pour une série et 35 XP de bonus de fin.'],
        ],
    },
    {
        id: 'stats',
        title: 'Records et statistiques',
        icon: Medal,
        intro: 'Plusieurs indicateurs existent. Ils ne mesurent pas la même chose.',
        items: [
            ['Score', 'Les points obtenus pendant la partie que tu viens de jouer.'],
            ['Meilleur score', 'Ton record : le score le plus élevé que tu as obtenu sur une seule partie terminée.'],
            ['Score total', 'La somme des scores de toutes tes parties terminées avec ton compte. Une partie moins réussie ajoute quand même son score au total.'],
            ['XP', 'Ton expérience cumulée. Elle est distincte du score et sert à ta progression et au classement.'],
        ],
    },
    {
        id: 'leaderboard',
        title: 'Classement et compétition',
        icon: Target,
        intro: 'Le classement général de QuizNiger est basé sur les XP cumulés, pas sur le score total.',
        items: [
            ['Gagner des places', 'Gagne des XP en terminant tes parties et en remplissant les conditions des bonus. Plus ton total d’XP est élevé, plus ta position peut progresser.'],
            ['Score total et classement', 'Le score total conserve la trace de tes performances cumulées, mais il ne détermine pas ton rang dans le classement général.'],
            ['Jouer avec un compte', 'En mode invité, tu peux jouer, mais tes scores et tes XP ne sont pas rattachés à un profil durable. Connecte-toi pour conserver ta progression.'],
        ],
    },
    {
        id: 'rules',
        title: 'Règles importantes',
        icon: ShieldCheck,
        intro: 'Ces règles garantissent une compétition cohérente entre les joueurs.',
        items: [
            ['Une réponse par question', 'Une réponse déjà enregistrée ne peut pas être remplacée par une autre. Une répétition identique liée à un problème de connexion ne crédite pas de points une deuxième fois.'],
            ['Partie abandonnée', 'Quitter avant la fin annule la partie : aucun score, XP ou bonus n’est ajouté à ton compte.'],
            ['Calcul officiel', 'Le backend valide les réponses et calcule le score et les XP. L’interface affiche les résultats renvoyés par le serveur.'],
        ],
    },
];

const quickSteps = [
    {
        title: '1. Réponds aux questions',
        description: 'Une partie contient 10 questions aléatoires. Chaque bonne réponse rapporte 80 points et chaque mauvaise réponse en retire 20.',
        icon: Gamepad2,
    },
    {
        title: '2. Construis des séries',
        description: 'Atteins 3 bonnes réponses consécutives pour gagner +50 points. Une mauvaise réponse remet la série à zéro.',
        icon: Sparkles,
    },
    {
        title: '3. Utilise les indices avec stratégie',
        description: 'Tu as 3 indices maximum. Chacun coûte 30 points et désactive le bonus de fin de partie.',
        icon: Lightbulb,
    },
    {
        title: '4. Termine et progresse',
        description: 'Termine les 10 questions. Avec au moins 7 bonnes réponses et aucun indice, tu gagnes aussi +200 points et +35 XP.',
        icon: CheckCircle2,
    },
];

export default function PlayerGuidePage() {
    const [step, setStep] = useState(0);
    const [openSection, setOpenSection] = useState('play');
    const activeStep = quickSteps[step];
    const StepIcon = activeStep.icon;

    return (
        <main className="min-h-screen bg-[#FDFBF6] px-4 py-8 sm:px-6 sm:py-12">
            <div className="mx-auto max-w-5xl">
                <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-qn-terracotta">
                    <ArrowLeft size={16}/> Retour à l’accueil
                </Link>

                <header className="mt-6 overflow-hidden rounded-[2rem] bg-qn-sahelnight px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10">
                    <div className="flex items-center gap-3 text-amber-300">
                        <BookOpen size={22}/>
                        <span className="text-xs font-black uppercase tracking-[0.2em]">Aide officielle</span>
                    </div>
                    <h1 className="mt-4 font-display text-3xl font-black sm:text-5xl">Guide du joueur</h1>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
                        Découvre les règles, comprends les scores et les XP, puis apprends comment progresser dans QuizNiger.
                    </p>
                </header>

                <section className="mt-7 rounded-3xl border border-amber-200 bg-white p-5 shadow-sm sm:p-7" aria-labelledby="quick-guide-title">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-qn-terracotta">Découverte guidée</p>
                            <h2 id="quick-guide-title" className="mt-1 font-display text-xl font-black text-slate-900 sm:text-2xl">Les bases en 4 étapes</h2>
                        </div>
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">Étape {step + 1} / {quickSteps.length}</span>
                    </div>
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-qn-sungold transition-all" style={{width: `${((step + 1) / quickSteps.length) * 100}%`}}/>
                    </div>
                    <div className="mt-6 flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-qn-terracotta">
                            <StepIcon size={28}/>
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-display text-lg font-black text-slate-900">{activeStep.title}</h3>
                            <p className="mt-2 text-sm leading-7 text-slate-600">{activeStep.description}</p>
                        </div>
                    </div>
                    <div className="mt-6 flex items-center justify-between gap-3">
                        <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">
                            Précédent
                        </button>
                        {step < quickSteps.length - 1 ? (
                            <button type="button" onClick={() => setStep((value) => Math.min(quickSteps.length - 1, value + 1))}
                                    className="btn-3d-green inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white">
                                Suivant <ArrowRight size={16}/>
                            </button>
                        ) : (
                            <Link to="/quiz" className="btn-3d-green inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white">
                                Prêt à jouer <Gamepad2 size={16}/>
                            </Link>
                        )}
                    </div>
                </section>

                <section className="mt-8" aria-labelledby="guide-sections-title">
                    <div className="mb-4">
                        <p className="text-xs font-black uppercase tracking-widest text-qn-terracotta">Toutes les règles</p>
                        <h2 id="guide-sections-title" className="mt-1 font-display text-2xl font-black text-slate-900">Consulter le guide complet</h2>
                    </div>
                    <div className="space-y-3">
                        {sections.map((section) => {
                            const Icon = section.icon;
                            const isOpen = openSection === section.id;
                            return (
                                <article key={section.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <button type="button" onClick={() => setOpenSection(isOpen ? '' : section.id)}
                                            aria-expanded={isOpen}
                                            className="flex w-full items-center justify-between gap-3 p-4 text-left sm:p-5">
                                        <span className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-qn-terracotta"><Icon size={20}/></span>
                                            <span className="font-display text-base font-black text-slate-900 sm:text-lg">{section.title}</span>
                                        </span>
                                        <ArrowRight size={18} className={`shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`}/>
                                    </button>
                                    {isOpen && (
                                        <div className="border-t border-slate-100 px-4 pb-5 pt-4 sm:px-5">
                                            <p className="text-sm leading-7 text-slate-600">{section.intro}</p>
                                            <div className="mt-4 space-y-3">
                                                {section.items.map(([title, description]) => (
                                                    <div key={title} className="rounded-xl bg-slate-50 p-4">
                                                        <h3 className="text-sm font-black text-slate-900">{title}</h3>
                                                        <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                </section>

                <section className="mt-8 rounded-3xl border border-emerald-200 bg-emerald-50 p-5 sm:p-7">
                    <div className="flex items-start gap-3">
                        <CircleHelp className="mt-1 shrink-0 text-emerald-700" size={22}/>
                        <div>
                            <h2 className="font-display text-lg font-black text-emerald-950">À retenir</h2>
                            <p className="mt-2 text-sm leading-7 text-emerald-900">
                                Le score récompense ta performance dans les parties. Les XP mesurent ta progression et déterminent le classement. Les deux sont liés à tes résultats, mais ils ne sont pas interchangeables.
                            </p>
                        </div>
                    </div>
                    <Link to="/quiz" className="btn-3d-green mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white">
                        Commencer une partie <ArrowRight size={16}/>
                    </Link>
                </section>
            </div>
        </main>
    );
}
