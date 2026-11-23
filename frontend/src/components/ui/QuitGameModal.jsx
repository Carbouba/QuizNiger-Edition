import { motion } from "motion/react";
import { AlertTriangle, Play } from "lucide-react";

/*
 * Boîte de dialogue stylée Sahelo-Casual lorsque le joueur souhaite quitter en cours de partie
 */
export function QuitGameModal({
    onQuit,
    isOpen,
    indx,
    totalQestions,
    onCancelQuit,
    quitSound,
    onBouttonClick
}) {
    if (!isOpen) return null;
    if (typeof quitSound === 'function') {
        quitSound();
    }

    const handleCancel = () => {
        if (typeof onBouttonClick === 'function') onBouttonClick();
        onCancelQuit();
    };

    const remaining = Math.max(0, totalQestions - indx);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border-2 border-slate-200 text-center"
            >
                {/* Bandeau d'alerte supérieur terracotta */}
                <div className="bg-qn-terracotta text-white py-3.5 px-6 flex items-center justify-center gap-2">
                    <AlertTriangle size={20} className="stroke-[2.5]" />
                    <span className="font-heading font-black text-sm uppercase tracking-wider">
                        Partie en cours
                    </span>
                </div>

                <div className="p-6">
                    <h3 className="font-heading font-black text-xl text-slate-900 mb-2">
                        Quitter la partie ?
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed mb-6">
                        Tu étais si bien parti ! Il te reste encore{" "}
                        <strong className="text-slate-900">{remaining} question{remaining > 1 ? 's' : ''}</strong>. 
                        Ta progression de la manche en cours sera perdue.
                    </p>

                    <div className="flex flex-col gap-3">
                        {/* Bouton sécurisant vert 3D : Continuer à jouer */}
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="btn-3d btn-3d-green w-full py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm uppercase tracking-wider font-heading cursor-pointer"
                        >
                            <Play size={16} className="fill-current" />
                            <span>Continuer à jouer</span>
                        </button>

                        {/* Lien discret abandon */}
                        <button
                            type="button"
                            onClick={onQuit}
                            className="py-2.5 px-4 text-xs font-bold font-heading text-rose-600 hover:text-rose-700 uppercase tracking-wider transition-colors cursor-pointer"
                        >
                            Quitter quand même
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
export default QuitGameModal;
