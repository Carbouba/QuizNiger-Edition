import { motion } from "motion/react";
import { AlertTriangle, Play } from "lucide-react";

/*
 * Boîte de dialogue stylée Sahelo-Casual lorsque le joueur souhaite quitter en cours de partie
 */
export function AccountActionModal({
    isOpen,
    onBouttonClick,
    onCancelQuit,
    action,
    quitSound,
    onValidate
                                   }) {
    if (!isOpen) return null;
    if (typeof quitSound === 'function') {
        quitSound();
    }

    const handleCancel = () => {
        if (typeof onBouttonClick === 'function') onBouttonClick();
        onCancelQuit();
    };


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
                        Danger
                    </span>
                </div>

                <div className="p-6">
                    <h3 className="font-heading font-black text-xl text-slate-900 mb-2">
                        {action === 'reset' ? 'Réinitialiser ma progression' : 'Supprimer mon compte'}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed mb-6">
                        {action === 'reset' ? 'Réinitialiser définitivement ton score, ton niveau et ton expérience ' : 'Supprimer définitivement ton compte QuizNiger ? Cette action est irréversible.'}
                    </p>

                    <div className="flex flex-col gap-3">
                        {/* Bouton sécurisant vert 3D : Continuer à jouer */}
                        <button
                            type="button"
                            onClick={() => {
                                onBouttonClick()
                                onValidate()
                            }}
                            className="btn-3d btn-3d-red w-full py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm uppercase tracking-wider font-heading cursor-pointer"
                        >
                            <span>Continuer</span>
                        </button>

                        {/* Lien discret abandon */}
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="py-2.5 px-4 text-xs font-bold font-heading text-slate-600 hover:text-slate-700 uppercase tracking-wider transition-colors cursor-pointer"
                        >
                            Annuler
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
export default AccountActionModal;
