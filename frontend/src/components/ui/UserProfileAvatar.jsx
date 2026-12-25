// Générateur de couleur déterministe pour les avatars
const AVATAR_COLORS = [
    'bg-blue-500', 'bg-indigo-500', 'bg-purple-500',
    'bg-pink-500', 'bg-teal-500', 'bg-emerald-500', 'bg-amber-500'
]

function getAvatarColor(name = '') {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function UserProfileAvatar({fullName = '', CustomFontSize = 'text-xl'}){

    const initial = fullName
    .trim()
    .split(' ') // Decoupe le nom par l'espace, renvoie une liste
    .map((n) => n[0]) // Parcour la liste recuperé la premiere lettre de chaque element
    .join('') // Joint Tous les elements en supprimment l'espace
    .slice(0, 2) // Extrais une portion de chaque element en commenàant par l'element 0 à 2 exclu
    .toUpperCase() // Transforme les lettre en majiscule

    return (
        <div className={`w-full h-full rounded-full ${getAvatarColor(fullName)} text-white  flex items-center justify-center font-bold ${CustomFontSize} shrink-0 shadow-2xs`}>
            {initial}
        </div>
    )
}