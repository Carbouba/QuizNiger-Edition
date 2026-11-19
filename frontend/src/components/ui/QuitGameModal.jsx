import {CheckCircle2, X, XCircle} from "lucide-react";
import {AnimatePresence, motion} from "motion/react";
import Buttons from "./Buttons.jsx";

/*
* Affiche une boîte de dialogue si le joueur tente de quitter en cours de partie.
* */
export function QuitGameModal({onQuit, isOpen, indx, totalQestions, onCancelQuit, quitSound, onBouttonClick}){
    if (!isOpen) return null;
    quitSound()
    const cancelQuit = () => {
        onBouttonClick()
        onCancelQuit()
    }
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <motion.div
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
                key={indx}
                initial={{opacity: 0, scale: 0.80}}
                animate={{opacity: 1, scale: 1}}
                exit={{ opacity: 0, scale: 0.80}}
            >
                <div className="px-6 py-2 bg-slate-200 text-slate-900 flex items-center gap-2">
                    <motion.div
                        initial={{scale: 0.90}}
                        animate={{scale: 1}}
                        className="p-2 -ml-2 text-white rounded-xl bg-quiz-error transition-colors"
                        title="Quitter la partie"
                    >
                        <X size={20} />
                    </motion.div>
                    Quiter la partie
                </div>
                <div className="px-6 py-2">
                    <p>
                        Etes vous sur de voulaoir quitter le jeux ? Il vous reste encore {totalQestions - indx} {totalQestions > 1 ? "questions" : "question"}
                    </p>
                </div>
                <div className="px-6 py-2 pt-2 flex items-center justify-between gap-1">
                    {/*<button*/}
                    {/*    onClick={onQuit}*/}
                    {/*    type="submit"*/}
                    {/*    className="w-full py-2.5 px-4 group bg-quiz-error hover:bg-brand-orange-hover text-white font-bold text-sm rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 hover:scale-[1.02] transition-all"*/}
                    {/*>*/}
                    {/*    <XCircle size={15} className="transition-all group-hover:scale-[1.5] " />*/}
                    {/*    Terminé la partie*/}
                    {/*</button>*/}
                    <Buttons onClick={onQuit} Icon={XCircle} text="Terminé la partie" type="red" size={15}/>
                    {/*<button*/}
                    {/*    onClick={() => {*/}
                    {/*        onBouttonClick()*/}
                    {/*        onCancelQuit()*/}
                    {/*    }}*/}
                    {/*    type="submit"*/}
                    {/*    className="w-full py-2.5 px-4 group bg-brand-green hover:bg-brand-green-hover  text-white font-bold text-sm rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 hover:scale-[1.02] transition-all"*/}
                    {/*>*/}
                    {/*    <CheckCircle2 size={15} className="transition-all group-hover:scale-[1.5] " />*/}
                    {/*    Revenir*/}
                    {/*</button>*/}
                    <Buttons Icon={CheckCircle2} onClick={cancelQuit} text="Revenir" type='green' size={15}/>
                </div>
            </motion.div>
        </div>
    );
}