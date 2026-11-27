import {useState, useEffect} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {Check, ArrowRight, ArrowLeft, Loader2, Trophy, Upload} from 'lucide-react';
import {useNavigate} from 'react-router-dom';
import {saveGoAnonymousa, saveUser} from '../../services/api.js';

const AVAILABLE_AVATARS = [
    {slug: "issoufou", name: "Issoufou"},
    {slug: "hadiza", name: "Hadiza"},
    {slug: "amastan", name: "Amastan"},
    {slug: "aissata", name: "Aïssata"},
    {slug: "oumarou", name: "Oumarou"},
    {slug: "tissalat", name: "Tissalat"},
    {slug: "fati", name: "Fati"},
    {slug: "boubacar", name: "Boubacar"},
    {slug: "khadija", name: "Khadija"},
    {slug: "ali", name: "Ali"}
];

export default function CreateProfileScreen({onBouttonClick, intro}) {
    const [fullName, setFullName] = useState("");
    const [userName, setUserName] = useState("");
    const [selectedAvatar, setSelectedAvatar] = useState("issoufou");
    const [activeTab, setActiveTab] = useState('infos'); // 'infos' | 'confirm'
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showAllAvatars, setShowAllAvatars] = useState(false);
    const [profile, setProfile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        if (intro) intro();
    }, [intro]);

    const handleUploadPicture = (e) => {
        const file = e.target.files[0] //

        if (!file) return;

        console.log("file", file)

        if (!file.type.startsWith('image/')) {
            setError('Veuillez sélectionner un fichier image valide (JPG, PNG, WebP).');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("L'image ne doit pas dépasser 5 Mo.");
            return;
        }

        // Fichier brut a envoyer a Django
        setProfile(file)

        // Pour l'affichage en direct
        setPreviewUrl(URL.createObjectURL(file))

        const reader = new FileReader()
        reader.onload = () => {
            setError('');
        };
        reader.readAsDataURL(file)

    }

    const handleContinue = (e) => {
        e.preventDefault();
        if (onBouttonClick) onBouttonClick();

        if (!fullName.trim() || !userName.trim()) {
            setError("Veuillez renseigner tous les champs obligatoires.");
            setTimeout(() => setError(""), 2500);
            return;
        }

        if (userName.includes(" ")) {
            setError("Le nom d'utilisateur ne doit pas contenir d'espace.");
            setTimeout(() => setError(""), 2500);
            return;
        }

        setActiveTab('confirm');
    };

    const handleFinalSave = () => {
        if (onBouttonClick) onBouttonClick();
        setLoading(true);

        const newUser = {
            full_name: fullName.trim(),
            user_name: userName.trim().toLowerCase(),
            avatar: selectedAvatar,
            created_at: new Date().toISOString()
        };

        saveUser(newUser);
        saveGoAnonymousa(false)

        setTimeout(() => {
            setLoading(false);
            navigate('/quiz');
        }, 1200);
    };

    const handleGoAnonylous =  () => {
        if (onBouttonClick) onBouttonClick();
        saveGoAnonymousa(true)
        navigate('/quiz');
    }

    const visibleAvatars = showAllAvatars ? AVAILABLE_AVATARS : AVAILABLE_AVATARS.slice(0, 4);

    return (
        <div className="w-full min-h-[calc(100vh-72px)] bg-[#FDFCF7] flex items-center justify-center py-10 px-4">
            <div
                className="w-full max-w-4xl bg-white rounded-[32px] border border-slate-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">

                {/* Volet décoratif gauche (sur Desktop) */}
                <div
                    className="hidden lg:flex lg:col-span-5 bg-[#047857] text-white p-10 flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-200 block mb-2">
                            BIENVENUE
                        </span>
                        <h2 className="font-display text-4xl font-bold leading-tight mb-4">
                            {activeTab === 'infos' ? "Ton voyage commence ici." : "Un nouveau champion se prépare."}
                        </h2>
                        <p className="text-emerald-100 text-sm leading-relaxed">
                            {activeTab === 'infos'
                                ? "Choisis ton identité de joueur et ton avatar pour explorer les trésors du Niger."
                                : "Ton profil devient ton passeport pour mesurer tes connaissances et relever les défis."}
                        </p>
                    </div>

                    {/* Décoration soleil */}
                    {/*<div className="relative z-10 my-8 flex justify-center">*/}
                    {/*    <div className="w-48 h-48 rounded-full bg-white/10 p-3 flex items-center justify-center">*/}
                    {/*        <img*/}
                    {/*            src={`/characters/full/${selectedAvatar}.svg`}*/}
                    {/*            alt=""*/}
                    {/*            className="h-44 object-contain object-bottom drop-shadow-lg"*/}
                    {/*            onError={(e) => {*/}
                    {/*                e.currentTarget.src = `/characters/avatars/${selectedAvatar}.svg`;*/}
                    {/*            }}*/}
                    {/*        />*/}
                    {/*    </div>*/}
                    {/*</div>*/}

                    <div
                        className="relative z-10 pt-4 border-t border-emerald-600/60 text-xs text-emerald-200 flex items-center justify-between">
                        <span>QuizNiger Édition</span>
                        {/*<span className="font-bold">✦ 100% Culture Sahélienne</span>*/}
                    </div>
                </div>

                {/* Volet formulaire droit */}
                <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">

                    {/* Indicateur d'étape */}
                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
                        <span className="text-[11px] font-black uppercase tracking-wider text-qn-terracotta">
                            {activeTab === 'infos' ? "Étape 1 sur 2" : "Étape 2 sur 2"}
                        </span>
                        <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-qn-oasis"/>
                            <span
                                className={`w-2.5 h-2.5 rounded-full ${activeTab === 'confirm' ? 'bg-qn-oasis' : 'bg-slate-200'}`}/>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {activeTab === 'infos' ? (
                            /* ÉTAPE 1 : FORMULAIRE D'INFOS + AVATAR */
                            <motion.div
                                key="step-1"
                                initial={{opacity: 0, x: -10}}
                                animate={{opacity: 1, x: 0}}
                                exit={{opacity: 0, x: 10}}
                                className="space-y-6"
                            >
                                <div>
                                    <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2">
                                        Faisons connaissance.
                                    </h1>
                                    <p className="text-slate-500 text-sm">
                                        Crée ton identité de joueur pour commencer l'aventure.
                                    </p>
                                </div>

                                {error && (
                                    <div
                                        className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2 animate-shake">
                                        <span>⚠️</span>
                                        <span>{error}</span>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    {/* Champ Nom complet */}
                                    <div>
                                        <label htmlFor="full_name"
                                               className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5 text-left">
                                            Ton nom complet
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="full_name"
                                                type="text"
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                placeholder="Ex: Boubacar Mamane Sani..."
                                                className="w-full bg-white border-2 border-slate-200 rounded-2xl px-4 py-3.5 text-slate-900 font-semibold text-sm outline-none focus:border-qn-oasis transition-colors"
                                                autoFocus
                                            />
                                            {fullName.trim().length > 2 && (
                                                <div
                                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-emerald-100 text-qn-oasis flex items-center justify-center">
                                                    <Check size={14}/>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Champ Nom de joueur / Pseudo */}
                                    <div>
                                        <label htmlFor="user_name"
                                               className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5 text-left">
                                            Ton nom de joueur
                                        </label>
                                        <div className="relative flex items-center">
                                            <span
                                                className="absolute left-3.5 w-7 h-7 rounded-lg bg-emerald-50 text-qn-oasis font-bold flex items-center justify-center text-xs">
                                                @
                                            </span>
                                            <input
                                                id="user_name"
                                                type="text"
                                                value={userName}
                                                onChange={(e) => setUserName(e.target.value.replace(/\s+/g, ''))}
                                                placeholder="Carbouba"
                                                className="w-full bg-white border-2 border-slate-200 rounded-2xl pl-13 pr-4 py-3.5 text-slate-900 font-semibold text-sm outline-none focus:border-qn-oasis transition-colors"
                                            />
                                        </div>
                                        <span className="block text-[10px] text-slate-400 mt-1 text-left">
                                            Ce nom sera visible dans les classements et sur ton profil.
                                        </span>
                                    </div>

                                    {/* Sélecteur d'Avatars culturels */}
                                    <div className="pt-2 text-left">
                                        <label
                                            className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                                            Choisis ton avatar
                                        </label>
                                        <div className="flex items-center gap-3 flex-wrap">
                                            {visibleAvatars.map((av) => {
                                                const isSelected = selectedAvatar === av.slug;
                                                return (
                                                    <button
                                                        key={av.slug}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedAvatar(av.slug);
                                                            if (onBouttonClick) onBouttonClick();
                                                        }}
                                                        className={`relative w-14 h-14 rounded-2xl p-1 transition-all cursor-pointer border-2 ${
                                                            isSelected
                                                                ? "border-qn-sungold bg-amber-50 shadow-md scale-105"
                                                                : "border-slate-200 bg-slate-50 hover:border-slate-300"
                                                        }`}
                                                        title={av.name}
                                                    >
                                                        <img
                                                            src={`/characters/avatars/${av.slug}.svg`}
                                                            alt={av.name}
                                                            className="w-full h-full object-cover rounded-xl"
                                                        />
                                                        {isSelected && (
                                                            <div
                                                                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-qn-sungold text-white flex items-center justify-center text-[10px] shadow-xs">
                                                                ✓
                                                            </div>
                                                        )}
                                                    </button>
                                                );

                                            })}

                                            {/* Bouton afficher plus */}
                                            <button
                                                type="button"
                                                onClick={() => setShowAllAvatars(!showAllAvatars)}
                                                className="w-14 h-14 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 font-bold text-xs flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer"
                                            >
                                                {showAllAvatars ? "Moins" : "+6"}
                                            </button>
                                        </div>
                                        <div className="flex  items-center gap-3 mt-3">
                                            <div className="w-24 h-24 rounded-full shrink-0  overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center shadow-sm">
                                                {previewUrl ? (
                                                    <img
                                                        src={previewUrl}
                                                        alt="Aperçu de l'avatar"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    /* Placeholder affiché avant la sélection d'un fichier */
                                                    <div
                                                        className="flex flex-col items-center justify-center text-slate-400 p-1 text-center">

                                                        <span className="text-[10px] mt-1 font-medium">---</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <label
                                                    className="flex flex-col items-center justify-center p-1 md:p-3 border-2 border-dashed border-slate-300 hover:border-amber-500 rounded-lg
                                                cursor-pointer bg-white transition-colors ">
                                                    <Upload className="w-4 h-4 text-amber-600 mb-1"/>
                                                    <span className="text-xs font-semibold text-slate-700">'Choisir une image sur votre PC'</span>
                                                    <span
                                                        className="text-[10px] text-slate-400">PNG, JPG, WebP jusqu'à 5 Mo</span>
                                                    <input
                                                        onChange={(e) => handleUploadPicture(e)}
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                    />
                                                </label>
                                                {profile && <p className="text-[10px] mt-2 text-black">Fichier téléversé : <span className="text-slate-400">{profile?.name}</span></p>}
                                                {previewUrl && <button
                                                    type="button"
                                                    onClick={() => {
                                                        setProfile('')
                                                        setPreviewUrl('')
                                                    }}
                                                    className="text-[11px] text-rose-600 p-1.5  rounded-sm hover:bg-rose-400/25 transition-all mt-1 font-medium cursor-pointer"
                                                >
                                                    Retirer la photo
                                                </button>}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 flex flex-col items-center justify-center gap-2">
                                    <button
                                        type="button"
                                        onClick={handleContinue}
                                        className="btn-3d-green w-full py-4 rounded-2xl font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md"
                                    >
                                        <span>Continuer avec ce profil</span>
                                        <ArrowRight size={18}/>
                                    </button>
                                    <h4>OU</h4>
                                    <button
                                        type="button"
                                        onClick={handleGoAnonylous}
                                        className="btn-3d-dark w-full py-4 rounded-2xl font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md"
                                    >
                                        <span>Jouer entant qu'anonyme</span>
                                        <ArrowRight size={18}/>
                                    </button>
                                    <p className="text-center md:text-[11px] text-xs text-slate-500">En mode anonyme, aucun compte n’est créé et le score repart à 0 à chaque partie.</p>
                                </div>
                            </motion.div>
                        ) : (
                            /* ÉTAPE 2 : CONFIRMATION DU PROFIL */
                            <motion.div
                                key="step-2"
                                initial={{opacity: 0, x: 10}}
                                animate={{opacity: 1, x: 0}}
                                exit={{opacity: 0, x: -10}}
                                className="space-y-6 text-center"
                            >
                                <div>
                                    <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2">
                                        Ton profil est prêt !
                                    </h1>
                                    <p className="text-slate-500 text-sm">
                                        Vérifie tes informations avant de rejoindre le défi.
                                    </p>
                                </div>

                                {/* Carte récapitulative */}
                                <div
                                    className="bg-[#FFF8EC] border-2 border-amber-200/80 rounded-3xl p-6 sm:p-8 flex flex-col items-center shadow-sm">
                                    {/* Avatar dans un anneau */}
                                    <div className="relative mb-4">
                                        <div
                                            className="w-24 h-24 rounded-full border-4 border-qn-terracotta bg-white p-1 shadow-md flex items-center justify-center overflow-hidden">
                                            <img
                                                src={previewUrl ? previewUrl : `/characters/avatars/${selectedAvatar}.svg`}
                                                alt={userName}
                                                className="w-full h-full object-cover rounded-full"
                                            />
                                        </div>
                                        <span
                                            className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-qn-sungold text-white text-[9px] font-black uppercase tracking-wider shadow-xs whitespace-nowrap">
                                            FUTUR CHAMPION
                                        </span>
                                    </div>

                                    <h2 className="font-display text-2xl font-bold text-slate-900 mt-2">
                                        {fullName}
                                    </h2>
                                    <p className="text-sm font-bold text-qn-oasis mb-6">
                                        @{userName}
                                    </p>

                                    {/* Rang de départ */}
                                    <div
                                        className="w-full p-3.5 rounded-2xl bg-white border border-amber-200 flex items-center justify-between text-left">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-10 h-10 rounded-xl bg-qn-sungold text-white flex items-center justify-center">
                                                <Trophy size={20}/>
                                            </div>
                                            <div>
                                                <span
                                                    className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">Rang de départ</span>
                                                <span className="font-display text-sm font-bold text-slate-800">Explorateur du Sahel</span>
                                            </div>
                                        </div>
                                        <span className="font-display font-bold text-base text-qn-sungold">01</span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="space-y-3 pt-2 flex flex-col justify-center items-center">
                                    <button
                                        type="button"
                                        onClick={handleFinalSave}
                                        disabled={loading}
                                        className="btn-3d-green w-full py-4 rounded-2xl font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin"/>
                                                <span>Création en cours...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Créer mon profil</span>
                                                <Check size={18}/>
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('infos')}
                                        disabled={loading}
                                        className="text-xs font-bold text-slate-500 p-2  rounded-sm hover:bg-slate-400/25 transition-all  hover:text-slate-800 flex items-center justify-center gap-1.5  py-2 cursor-pointer"
                                    >
                                        <ArrowLeft size={14}/>
                                        <span>Modifier mes informations</span>
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                </div>

            </div>
        </div>
    );
}
