export default function CharactersSection() {
    const characterPairs = [
        {
            number: "01",
            region: "Fleuve Niger",
            culture: "Zarma-Songhaï",
            female: { name: "Aïssata", slug: "aissata" },
            male: { name: "Issoufou", slug: "issoufou" },
            bgClass: "bg-[#153B63] border-blue-900/60"
        },
        {
            number: "02",
            region: "Centre-Sud",
            culture: "Haoussa",
            female: { name: "Hadiza", slug: "hadiza" },
            male: { name: "Oumarou", slug: "oumarou" },
            bgClass: "bg-[#9A3412] border-orange-900/60"
        },
        {
            number: "03",
            region: "Aïr & Ténéré",
            culture: "Touareg",
            female: { name: "Tissalat", slug: "tissalat" },
            male: { name: "Amastan", slug: "amastan" },
            bgClass: "bg-[#172B59] border-indigo-900/60"
        },
        {
            number: "04",
            region: "Sahel pastoral",
            culture: "Peule-Wodaabe",
            female: { name: "Fati", slug: "fati" },
            male: { name: "Boubacar", slug: "boubacar" },
            bgClass: "bg-[#351A23] border-pink-950/60"
        },
        {
            number: "05",
            region: "Est nigérien",
            culture: "Kanouri-Manga",
            female: { name: "Khadija", slug: "khadija" },
            male: { name: "Ali", slug: "ali" },
            bgClass: "bg-[#42182A] border-rose-950/60"
        }
    ];

    return (
        <section className="py-24 bg-qn-sahelnight text-white relative overflow-hidden border-t border-slate-800">
            {/* Décoration douce d'arrière-plan */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-emerald-900/10 blur-[140px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                
                {/* En-tête */}
                <div className="max-w-3xl mx-auto text-center mb-16">
                    <span className="text-xs font-black tracking-widest text-qn-sungold uppercase block mb-3">
                        LES VISAGES DE L'AVENTURE
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight mb-4">
                        Dix personnages. <br />
                        Mille histoires à raconter.
                    </h2>
                    <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
                        Des guides fictifs inspirés de traditions vestimentaires du Niger. Chacun accompagne une famille de défis et existe aussi comme avatar personnalisable pour ton profil.
                    </p>
                </div>

                {/* Défilement ou Grille des 5 cartes de régions culturelles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {characterPairs.map((pair, idx) => (
                        <div
                            key={idx}
                            className={`rounded-3xl p-5 border flex flex-col justify-between relative overflow-hidden group hover:-translate-y-2 transition-all duration-300 min-h-[460px] ${pair.bgClass}`}
                        >
                            {/* Numéro de carte */}
                            <span className="absolute top-4 right-4 font-display font-bold text-xl text-white/30">
                                {pair.number}
                            </span>

                            {/* Zone centrale des deux personnages */}
                            <div className="flex-1 flex items-end justify-center gap-1 pt-8 pb-4 relative">
                                <div className="w-1/2 relative group-hover:scale-105 transition-transform duration-300">
                                    <img
                                        src={`/characters/full/${pair.female.slug}.svg`}
                                        alt={pair.female.name}
                                        className="w-full h-52 object-contain object-bottom drop-shadow-md"
                                        onError={(e) => {
                                            e.currentTarget.src = `/characters/avatars/${pair.female.slug}.svg`;
                                        }}
                                    />
                                    <span className="block text-center text-[10px] font-bold text-slate-200 mt-1 bg-black/40 rounded-full py-0.5 px-2">
                                        {pair.female.name}
                                    </span>
                                </div>
                                <div className="w-1/2 relative group-hover:scale-105 transition-transform duration-300">
                                    <img
                                        src={`/characters/full/${pair.male.slug}.svg`}
                                        alt={pair.male.name}
                                        className="w-full h-52 object-contain object-bottom drop-shadow-md"
                                        onError={(e) => {
                                            e.currentTarget.src = `/characters/avatars/${pair.male.slug}.svg`;
                                        }}
                                    />
                                    <span className="block text-center text-[10px] font-bold text-slate-200 mt-1 bg-black/40 rounded-full py-0.5 px-2">
                                        {pair.male.name}
                                    </span>
                                </div>
                            </div>

                            {/* Métadonnées de région et culture */}
                            <div className="pt-4 border-t border-white/10">
                                <span className="text-[9px] font-black uppercase tracking-wider text-qn-sun-highlight block mb-1">
                                    {pair.region}
                                </span>
                                <h3 className="font-display text-xl font-bold text-white mb-3">
                                    {pair.culture}
                                </h3>

                                <div className="flex items-center gap-2">
                                    <div className="flex -space-x-2">
                                        <img
                                            src={`/characters/avatars/${pair.female.slug}.svg`}
                                            alt=""
                                            className="w-7 h-7 rounded-full border border-white bg-slate-800 object-cover"
                                        />
                                        <img
                                            src={`/characters/avatars/${pair.male.slug}.svg`}
                                            alt=""
                                            className="w-7 h-7 rounded-full border border-white bg-slate-800 object-cover"
                                        />
                                    </div>
                                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                                        Avatars prêts
                                    </span>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>

                {/* Note éthique et culturelle */}
                <p className="text-center text-xs text-slate-500 max-w-xl mx-auto mt-12 leading-relaxed">
                    Ces personnages sont des créations originales et fictives inspirées de styles vestimentaires régionaux, conçues pour célébrer la richesse culturelle du Niger dans un esprit ludique et inclusif.
                </p>

            </div>
        </section>
    );
}
