import { Target, Lightbulb, Trophy } from 'lucide-react';

export default function FeaturesSection() {
    const features = [
        {
            number: "01",
            title: "Des défis rapides",
            description: "10 questions uniques, 3 minutes par manche et juste ce qu'il faut de challenge pour stimuler l'esprit.",
            icon: Target,
            color: "text-qn-terracotta bg-orange-100/80 border-orange-200"
        },
        {
            number: "02",
            title: "On apprend en jouant",
            description: "Chaque question révèle des détails fascinants sur le patrimoine, les traditions et les villes du Sahel.",
            icon: Lightbulb,
            color: "text-qn-oasis bg-emerald-100/80 border-emerald-200"
        },
        {
            number: "03",
            title: "Toujours plus haut",
            description: "Records personnels persistés, bonus sans indice et titres honorifiques pour mesurer tes progrès.",
            icon: Trophy,
            color: "text-qn-sungold bg-amber-100/80 border-amber-200"
        }
    ];

    return (
        <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* En-tête de section */}
                <div className="max-w-3xl mx-auto text-center mb-16">
                    <span className="text-xs font-black tracking-widest text-qn-terracotta uppercase block mb-3">
                        UN PAYS, MILLE HISTOIRES
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight mb-4">
                        Apprendre sans même <br />
                        s'en rendre compte.
                    </h2>
                    <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
                        Des questions accessibles, des réponses enrichissantes et cette envie immédiate de relancer une partie pour battre son propre record.
                    </p>
                </div>

                {/* 3 Cartes de bénéfices */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {features.map((feature, idx) => {
                        const Icon = feature.icon;
                        return (
                            <div
                                key={idx}
                                className="relative p-8 rounded-3xl bg-slate-50/70 border border-slate-200/80 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                            >
                                <span className="absolute top-6 right-6 font-display font-bold text-2xl text-slate-300">
                                    {feature.number}
                                </span>

                                <div>
                                    <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center mb-6 ${feature.color}`}>
                                        <Icon size={26} />
                                    </div>
                                    <h3 className="font-display text-2xl font-bold text-slate-900 mb-3">
                                        {feature.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

            </div>
        </section>
    );
}
