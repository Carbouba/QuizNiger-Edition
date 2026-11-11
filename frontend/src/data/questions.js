/**
 * Banque de questions pour "QuizNiger Édition"
 * Thématiques : Géographie, Culture, Histoire, Agriculture & Société du Niger et de l'Afrique de l'Ouest.
 */
export const ALL_QUESTIONS = [
    {
        id: 'geo-1',
        category: 'Géographie',
        text: "Quelle est la capitale du Niger ?",
        answer: "Niamey",
        options: ["Niamey", "Agadez", "Zinder", "Maradi"],
        hint: "Située sur les rives du fleuve Niger, c'est le poumon administratif du pays."
    },
    {
        id: 'hist-1',
        category: 'Histoire',
        text: "En quelle année le Niger a-t-il accédé à son indépendance ?",
        answer: "1960",
        options: ["1958", "1960", "1962", "1974"],
        hint: "Cette année est souvent appelée 'l'année de l'Afrique'."
    },
    {
        id: 'hist-2',
        category: 'Histoire',
        text: "De quel pays le Niger a-t-il obtenu son indépendance ?",
        answer: "France",
        options: ["Amerique", "France", "Chine", "Espagne"],
        hint: "Cette année est souvent appelée 'l'année de l'Afrique'."
    },
    {
        id: 'hist-3',
        category: 'Histoire',
        text: "Qui fut le premier président du Niger indépendant ?",
        answer: "Diori Hamani",
        options: ["Seyni Kountché", "Tandja Mahamadou", "Diori Hamani", "Ibrahim Baré"],
        hint: "Cette année est souvent appelée 'l'année de l'Afrique'."
    },
    {
        id: 'cult-1',
        category: 'Culture & Gastronomie',
        text: "Quelle spécialité de viande séchée et épicée est mondialement réputée au Niger ?",
        answer: "Kilishi",
        options: ["Suya", "Kilishi", "Dambou", "Chawarma"],
        hint: "De fines lamelles de viande enrobées d'une pâte d'arachide et d'épices séchées au soleil."
    },
    {
        id: 'cult-8',
        category: 'Culture & Gastronomie',
        text: "Comment appelle-t-on la bouillie de mil bue le matin ?",
        answer: "Koko",
        options: ["Boullie", "Tapioka", "Degué", "Koko"],
        hint: "De fines lamelles de viande enrobées d'une pâte d'arachide et d'épices séchées au soleil."
    },
    {
        id: 'cult-4',
        category: 'Culture & Gastronomie',
        text: "Comment s'appelle le thé vert très sucré bu tout au long de la journée ?",
        answer: "Ataye",
        options: ["Tisane", "Lipton", "Ataye", "Café"],
        hint: "De fines lamelles de viande enrobées d'une pâte d'arachide et d'épices séchées au soleil."
    },
    {
        id: 'cult-3',
        category: 'Culture & Gastronomie',
        text: "Comment appelle-t-on le griot au Niger en langue haoussa ?",
        answer: "Maroki",
        options: ["Griot", "Maroki", "Talibé", "Almagiri"],
        hint: "De fines lamelles de viande enrobées d'une pâte d'arachide et d'épices séchées au soleil."
    },
    {
        id: 'geo-2',
        category: 'Géographie',
        text: "Quel grand fleuve d'Afrique de l'Ouest traverse le sud-ouest du Niger ?",
        answer: "Le Niger",
        options: ["Le Nil", "Le Congo", "Le Niger", "Le Sénégal"],
        hint: "Le pays et ce fleuve partagent exactement le même nom."
    },
    {
        id: 'cult-2',
        category: 'Culture',
        text: "Quelle cité historique est réputée pour sa Grande Mosquée en terre et son minaret de 27m ?",
        answer: "Agadez",
        options: ["Tahoua", "Diffa", "Agadez", "Dosso"],
        hint: "Cette ville est classée au patrimoine mondial de l'UNESCO comme porte du désert."
    },
    {
        id: 'cult-5',
        category: 'Culture',
        text: "Quel vêtement long et ample est porté par les hommes nigériens ?",
        answer: "Boubou",
        options: ["Bazin", "Boubou", "Shadda", "Tissu"],
        hint: "Cette ville est classée au patrimoine mondial de l'UNESCO comme porte du désert."
    },
    {
        id: 'cult-6',
        category: 'Culture',
        text: "Quel mot signifie 'bienvenue' en haoussa ?",
        answer: "Barka da zuwa",
        options: ["Barka", "Sannu", "Barka da zuwa", "Ina ini"],
        hint: "Cette ville est classée au patrimoine mondial de l'UNESCO comme porte du désert."
    },
    {
        id: 'econ-1',
        category: 'Économie',
        text: "Quelle est la monnaie officielle utilisée au Niger ?",
        answer: "Franc CFA",
        options: ["Naira", "Franc CFA", "Cedi", "Ouguiya"],
        hint: "C'est la monnaie commune de la zone UEMOA."
    },
    {
        id: 'geo-3',
        category: 'Géographie',
        text: "Quel pays voisin frontalier se situe directement au sud du Niger ?",
        answer: "Nigeria",
        options: ["Ghana", "Nigeria", "Mali", "Sénégal"],
        hint: "C'est le géant démographique et économique anglophone voisin."
    },
    {
        id: 'soci-1',
        category: 'Société',
        text: "Comment appelle-t-on les citoyens de la République du Niger ?",
        answer: "Nigériens",
        options: ["Nigérians", "Nigériens", "Nigérois", "Nigéris"],
        hint: "À ne pas confondre avec les Nigérians qui habitent au Nigeria."
    },
    {
        id: 'lang-1',
        category: 'Langues',
        text: "Quelle est la langue nationale la plus largement parlée au Niger ?",
        answer: "Haoussa",
        options: ["Haoussa", "Djerma-Songhaï", "Tamasheq", "Kanouri"],
        hint: "C'est aussi une langue commerciale majeure parlée dans plusieurs pays de la sous-région."
    },
    {
        id: 'geo-4',
        category: 'Géographie',
        text: "Quel est le point culminant du Niger situé dans les monts Bagzane ?",
        answer: "Mont Idoukal-n-Taghès",
        options: ["Mont Idoukal-n-Taghès", "Mont Cameroun", "Pic Bongo", "Mont Nimba"],
        hint: "Il culmine à plus de 2 000 mètres d'altitude dans le massif de l'Aïr."
    },
    {
        id: 'cult-3',
        category: 'Culture',
        text: "Quel festival annuel célèbre la rencontre des éleveurs nomades Peuls et Touaregs à Ingall ?",
        answer: "La Cure Salée",
        options: ["La Cure Salée", "Le Guérewol", "Le FESPACO", "Le Bianou"],
        hint: "Ce rassemblement pastoral historique a lieu à la fin de la saison des pluies."
    },
    {
        id: 'agri-1',
        category: 'Agriculture',
        text: "Quel est l'aliment céréalier de base traditionnellement cultivé et consommé au Niger ?",
        answer: "Le Mil",
        options: ["Le Blé", "Le Mil", "L'Orge", "L'Avoine"],
        hint: "Une céréale très résistante à la sécheresse sahélienne servant à faire la pâte et la bouillie."
    },
    // Questions Textuelles Ouvertes (sans options)
    {
        id: 'symb-text-1',
        category: 'Faune & Symboles',
        text: "Quel est l'oiseau symbole national emblématique du Niger ?",
        answer: "Grue Couronnée",
        hint: "Un grand oiseau majestueux des zones humides portant une houppe dorée sur la tête."
    },
    {
        id: 'geo-text-1',
        category: 'Géographie',
        text: "Quel pays limitrophe se situe directement au nord du Niger ?",
        answer: "Algérie",
        hint: "C'est le plus grand pays du continent africain."
    },
    {
        id: 'art-text-1',
        category: 'Artisanat',
        text: "Quel métal précieux est traditionnellement forgé par les artisans bijoutiers d'Agadez ?",
        answer: "Argent",
        hint: "Les célèbres croix d'Agadez sont façonnées dans ce métal blanc brillant."
    }
];

/**
 * Mélange aléatoire (Fisher-Yates)
 */
export function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/**
 * Sélectionne un échantillon de 10 questions aléatoires
 */
export function getTenRandomQuestions() {
    const shuffled = shuffleArray(ALL_QUESTIONS);
    return shuffled.slice(0, 10);
}
