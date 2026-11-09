
import { motion } from 'motion/react';
import {Send} from "lucide-react";
import {useState} from "react";

export default function CreateProfileScreen() {
    const [fulleName, setFullName] = useState("")
    const [userName, setUserName] = useState("")
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            // onSubmit(value);
        }
    };

    return (
        <motion.div
            key="finished"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center p-8 md:p-12 text-center max-w-3xl mx-auto w-full bg-slate-500"
        >
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight mb-1">
                Bienvenue !
            </h2>
            <p className="text-slate-500 text-sm font-medium mb-6">
                Commençons par créer ton profile
            </p>
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col  w-full"
            >
                <div className="flex flex-col gap-2">
                    <label htmlFor="full_name">Quel est ton nom complet ?</label>
                    <input
                        id="full_name"
                        type="text"
                        value={fulleName}
                        onChange={(e) => setFullName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Tapez votre réponse ici..."
                        className=
                            "flex-1 bg-white border-2 rounded-2xl px-5 py-4 font-semibold text-base md:text-lg text-slate-900 outline-none transition-all placeholder:text-slate-400 custom-button-shadow"
                        autoFocus={true}
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <label htmlFor="user_name">Quel est ton nom complet ?</label>
                    <input
                        id="user_name"
                        type="text"
                        value={fulleName}
                        onChange={(e) => setFullName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Tapez votre réponse ici..."
                        className=
                            "flex-1 bg-white border-2 rounded-2xl px-5 py-4 font-semibold text-base md:text-lg text-slate-900 outline-none transition-all placeholder:text-slate-400 custom-button-shadow"
                        autoFocus={true}
                    />
                </div>
            </motion.div>


            <button
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-2xl font-bold uppercase tracking-wider text-sm transition-all cursor-pointer disabled:opacity-40 disabled:scale-100 flex items-center justify-center gap-2 shadow-sm"
            >
                <Send size={16} />
                <span>Valider</span>
            </button>
        </motion.div>
    );
}
