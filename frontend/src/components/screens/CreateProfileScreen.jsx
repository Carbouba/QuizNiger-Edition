import {AnimatePresence, motion} from 'motion/react';
import {
    Send,
    Loader2,
    AlertCircle,
    ArrowLeftFromLineIcon,
    ArrowRight,
    ArrowLeftIcon,
    ArrowRightFromLineIcon
} from "lucide-react";
import {useEffect, useState} from "react";
import {saveUser} from "../../services/api.js";
import {Link, Navigate, useNavigate} from "react-router-dom";

// Générateur de couleur déterministe pour les avatars
const AVATAR_COLORS = [
    'bg-blue-500', 'bg-indigo-500', 'bg-purple-500',
    'bg-pink-500', 'bg-teal-500', 'bg-emerald-500', 'bg-amber-500'
];

function getAvatarColor(name = '') {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function CreateProfileScreen({onBouttonClick, intro}) {
    const [fulleName, setFullName] = useState("")
    const [userName, setUserName] = useState("")
    const [creatingProfileLoading, setCreatingProfileLoading] = useState(false)
    const [validatingProfileLoading, setValidatingProfileLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('infos')
    const [error, setError] = useState('')
    const [userNameHasBlank, setUserNameHasBlank] = useState(false)

    const navigate = useNavigate()

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSubmit(e)
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!userName || !fulleName) {
            setError('Veuillez renseigner tous les champs.')
            setTimeout(() => {
                setError('')
            }, 2000)
            return
        }
        if (userName.includes(' ')){
            setError('Le nom d\'utilisateur ne doit pas contenir d\'espace.')
            setTimeout(() => {
                setError('')
            }, 2000)
            return
        }
        setValidatingProfileLoading(true)
        setTimeout(() => {
            setValidatingProfileLoading(false)
            setActiveTab('confirm')
        }, 1000)
    }

    const handleSaveProfile = () => {

        const user = {
            full_name: fulleName,
            user_name: userName
            .trim()
            .toLowerCase()
        }
        saveUser(user)

        // Envoie un +1 dans votre tableau de bord Umami !
        window.umami?.track(`Nouveau joueur: ${userName}`)

        setTimeout(() => {
            return navigate('/quiz')
        }, 2000)
    }


    const playIntro = () => intro()


    useEffect(() => {
        playIntro()
    }, [])

    const initial = fulleName
    .trim()
    .split(' ') // Decoupe le nom par l'espace, renvoie une liste
    .map((n) => n[0]) // Parcour la liste recuperé la premiere lettre de chaque element
    .join('') // Joint Tous les elements en supprimment l'espace
    .slice(0, 2) // Extrais une portion de chaque element en commenàant par l'element 0 à 2 exclu
    .toUpperCase() // Transforme les lettre en majiscule

    return (
        <motion.div
            key="new-profile"
            initial={{opacity: 0, scale: 0.98}}
            animate={{opacity: 1, scale: 1}}
            className="flex flex-col items-center p-8 md:p-12 text-center max-w-3xl mx-auto w-full "
        >


                {
                    activeTab === 'infos' && (
                        <>
                            <motion.div
                                initial={{opacity: 0, y: 10}}
                                animate={{opacity: 1, y: 0}}
                                transition={{duration: 1}}
                                exit={{opacity: 0}}
                            >
                                <motion.div
                                    key="h1.1"
                                    initial={{opacity: 0, y: 5}}
                                    animate={{opacity: 1, y: 0}}
                                    transition={{duration: .90}}

                                >
                                    <h2 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight mb-1">
                                        Bienvenue !
                                    </h2>
                                    <p className="text-slate-500 text-sm md:text-xl font-medium mb-8">
                                        Commençons par créer votre profil
                                    </p>
                                </motion.div>
                                <div
                                    className="flex flex-col sm:flex-row sm:items-center gap-3 w-full mb-8"
                                >
                                    <div
                                        className="flex sm:flex-1 flex-col text-left gap-1 text-slate-500 font-bold text-xs sm:text-sm">
                                        <label htmlFor="full_name">Quel est votre nom complet ?</label>
                                        <input
                                            id="full_name"
                                            type="text"
                                            value={fulleName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            placeholder="Exp: Boubacar Mamane Sani..."
                                            className=
                                                "flex-1 bg-white border-2 rounded-2xl px-5 py-4 font-semibold text-base md:text-lg text-slate-900 outline-none transition-all placeholder:text-slate-400 custom-button-shadow"
                                            autoFocus={true}
                                        />
                                    </div>
                                    <div
                                        className="flex flex-col text-left sm:items-start gap-1 text-slate-500 font-bold text-xs sm:text-sm">
                                        <label htmlFor="user_name">Choisissez un nom de joueur</label>
                                        <input
                                            id="user_name"
                                            type="text"
                                            value={userName}
                                            onChange={(e) => setUserName(e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            placeholder="Exp: Carbouba...."
                                            className=
                                                "flex-1 bg-white border-2 rounded-2xl px-5 py-4 font-semibold text-base md:text-lg text-slate-900 outline-none transition-all placeholder:text-slate-400 custom-button-shadow"
                                        />
                                    </div>
                                </div>

                                <AnimatePresence mode={"wait"}>
                                    {error && (
                                        <motion.div
                                            className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs flex items-start gap-2.5 animate-in fade-in mb-4"
                                            key="error"
                                            initial={{y: -10, opacity: 0}}
                                            animate={{y: 0, opacity: 1}}
                                            exit={{y: -10, opacity: 0}}
                                            transition={{duration: .25, y: {type: 'spring', bounce: .5}}}
                                        >
                                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"/>
                                            <span className="font-semibold">{error}</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div
                                    className="flex flex-col-reverse gap-2 md:flex-row w-full">
                                    {/*<Link*/}
                                    {/*    to="/quiz"*/}
                                    {/*    onClick={() => onBouttonClick()}*/}
                                    {/*    className={`cursor-pointer active:scale-95 px-8 py-4 bg-brand-orange hover:bg-brand-orange-hover text-white rounded-2xl font-bold uppercase tracking-wider text-sm transition-all disabled:opacity-40  flex items-center justify-center gap-2 shadow-sm w-full`}*/}
                                    {/*>*/}
                                    {/*    <ArrowLeftFromLineIcon size={16}/>*/}
                                    {/*    <span>Retour à l'accueil</span>*/}
                                    {/*</Link>*/}
                                    <button
                                        onClick={(e) => {
                                            onBouttonClick()
                                            handleSubmit(e)
                                        }}
                                        disabled={validatingProfileLoading}
                                        className={`group cursor-pointer active:scale-95 px-8 py-4 bg-brand-blue hover:bg-brand-blue-hover text-white rounded-2xl font-bold uppercase tracking-wider text-sm transition-all disabled:opacity-40  flex items-center justify-center gap-2 shadow-sm w-full`}
                                    >
                                        {validatingProfileLoading
                                            ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin"/>
                                                    <span>Chargement...</span>
                                                </>
                                            ) :
                                            (
                                                <>
                                                    <span>Suivant</span>
                                                    <ArrowRightFromLineIcon size={16} className="group-hover:scale-[1.5] group-hover:translate-x-1 transition-all"/>
                                                </>
                                            )
                                        }

                                    </button>
                                </div>
                            </motion.div>

                        </>
                    )
                }

            {activeTab === 'confirm' && (
                <>
                        <motion.div key="confirm"
                                    initial={{opacity: 0, y: 8}}
                                    animate={{opacity: 1, y: 0}}
                                    transition={{duration: 1}}
                                    exit={{opacity: 0}}

                        >
                            <motion.div
                                key="h1"
                                initial={{opacity: 0, scale: 0.90}}
                                animate={{opacity: 1, scale: 1}}>
                                <h2 className="text-4xl text-center md:text-6xl font-black text-slate-900 tracking-tight mb-1">
                                    👋 Barka da zuwa
                                </h2>
                                <p className="text-slate-500 text-sm md:text-xl font-medium mb-8">
                                    Veuillez revérifier les informations que vous avez fournies.
                                </p>
                            </motion.div>

                            <div className="flex flex-col items-center gap-2">
                                <div className={`w-20 h-20 rounded-full ${getAvatarColor(fulleName)} text-white  flex items-center justify-center font-bold text-xl shrink-0 shadow-2xs`}>
                                    {initial}
                                </div>
                                <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight mb-1">
                                    {fulleName}
                                </h2>
                                <p className="text-slate-500 text-xl font-medium mb-8">
                                    @{userName}
                                </p>
                            </div>


                            <motion.div
                                key="btns"
                                initial={{opacity: 0, y: 8}}
                                animate={{opacity: 1, y: 0}}
                                className="flex flex-col-reverse gap-2 md:flex-row">
                                <button
                                    onClick={() => {
                                        onBouttonClick()
                                        setActiveTab('infos')
                                    }}
                                    className={`group cursor-pointer active:scale-95 px-8 py-4 bg-brand-orange hover:bg-brand-orange-hover text-white rounded-2xl font-bold uppercase tracking-wider text-sm transition-all disabled:opacity-40  flex items-center justify-center gap-2 shadow-sm w-full`}
                                >
                                    <ArrowLeftFromLineIcon size={16} className="group-hover:scale-[1.5] group-hover:-translate-x-1 transition-all"/>
                                    <span>Retourner</span>
                                </button>
                                <button
                                    onClick={() => {
                                        onBouttonClick()
                                        setCreatingProfileLoading(!creatingProfileLoading)
                                        handleSaveProfile()
                                    }}
                                    disabled={creatingProfileLoading}
                                    className={`group cursor-pointer active:scale-95 px-8 py-4 bg-brand-green hover:bg-brand-green-hover text-white rounded-2xl font-bold uppercase tracking-wider text-sm transition-all disabled:opacity-40  flex items-center justify-center gap-2 shadow-sm w-full`}
                                >
                                    {creatingProfileLoading
                                        ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin"/>
                                                <span>Création du profil...</span>
                                            </>
                                        ) :
                                        (
                                            <>
                                                <Send size={16} className="group-hover:scale-[1.2] group-hover:translate-x-1 transition-all"/>
                                                <span>Créer mon profil</span>
                                            </>
                                        )
                                    }

                                </button>

                            </motion.div>
                        </motion.div>


                </>
            )}
        </motion.div>
    );
}
