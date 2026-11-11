import {useState, useCallback, useEffect} from 'react';

/**
 * useSoundEffects : Générateur d'effets sonores via la Web Audio API native.
 */

const SOUND_PRESETS = {
    // 1. Clic sur n'importe quel bouton
    buttonClick: {
        notes: [480, 720],       // Deux notes rapides qui montent
        durees: [0.03, 0.05],    // Très court
        type: 'sine',
        volume: 0.08             // Modifiez ici si le clic est trop fort ou trop faible !
    },

    // 2. Musique douce d'accueil (StartScreen)
    intro: {
        notes: [330, 392, 494, 587], // Accord musical zen
        durees: [0.25, 0.25, 0.35, 0.50],
        type: 'sine',
        volume: 0.09
    },

    // 3. Coup d'envoi quand le quiz commence (QuizScreen)
    gameStart: {
        notes: [440, 554, 880],  // "Prêt ? Partez !"
        durees: [0.08, 0.08, 0.25],
        type: 'sine',
        volume: 0.12
    },

    // 4. Bonne réponse (+1 pt)
    correct: {
        notes: [523, 659, 784],  // Do - Mi - Sol joyeux
        durees: [0.08, 0.08, 0.16],
        type: 'sine',
        volume: 0.12
    },

    // 5. Mauvaise réponse (-1 pt)
    error: {
        notes: [220, 160],       // Deux notes graves qui descendent
        durees: [0.12, 0.22],
        type: 'triangle',        // Onde triangle pour marquer l'erreur
        volume: 0.10
    },

    // 6. Indice demandé (💡)
    hint: {
        notes: [880, 1175],      // Deux notes très aiguës type "idée / carillon"
        durees: [0.06, 0.18],
        type: 'sine',
        volume: 0.09
    },

    // 7. Victoire (Nouveau record battu !)
    victory: {
        notes: [440, 554, 659, 880], // Fanfare montante
        durees: [0.10, 0.10, 0.10, 0.40],
        type: 'sine',
        volume: 0.14
    },

    // 8. Défaite (Record non battu)
    defeat: {
        notes: [392, 349, 311, 261], // Petite mélodie descendante mélancolique
        durees: [0.18, 0.18, 0.22, 0.45],
        type: 'triangle',
        volume: 0.10
    }
};

// Fonctiion qui recupére les preference de son persistant
function getSoundPreference(){
    return localStorage.getItem('quiz_sound')
}

// Fonction qui sauvegarde les preference de son
function saveSoundPreference(choice){
    localStorage.setItem('quiz_sound', choice)
}


export function useSoundEffects() {
    const [isMuted, setIsMuted] = useState(false);

    const toggleSound = useCallback(() => {
        setIsMuted((prev) => !prev);
    }, []);

    // useEffect(() => {
    //     saveSoundPreference(isMuted)
    // }, [isMuted]);

    /**
     * Synthétise un son à partir d'une suite de fréquences en Hertz
     */
        // Fonction interne qui lit la configuration d'un preset sonore
    const playPreset = useCallback((preset) => {
            if (isMuted || !preset) return;

            try {
                const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtxClass) return;

                const audioCtx = new AudioCtxClass();
                let startTime = audioCtx.currentTime;

                preset.notes.forEach((freq, index) => {
                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    const duration = preset.durees[index] || 0.1;

                    osc.type = preset.type || 'sine';
                    osc.frequency.setValueAtTime(freq, startTime);

                    // Réglage du volume avec fondu doux
                    const vol = preset.volume || 0.10;
                    gain.gain.setValueAtTime(vol, startTime);
                    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

                    osc.connect(gain);
                    gain.connect(audioCtx.destination);

                    osc.start(startTime);
                    osc.stop(startTime + duration);

                    startTime += duration;
                });
            } catch (e) {
                console.warn("AudioContext non disponible ou bloqué", e);
            }
        }, [isMuted]);

    // Déclencheurs simples utilisant les presets du haut
    const playButtonClick = useCallback(() => playPreset(SOUND_PRESETS.buttonClick), [playPreset]);
    const playIntro       = useCallback(() => playPreset(SOUND_PRESETS.intro), [playPreset]);
    const playGameStart   = useCallback(() => playPreset(SOUND_PRESETS.gameStart), [playPreset]);
    const playCorrect     = useCallback(() => playPreset(SOUND_PRESETS.correct), [playPreset]);
    const playError       = useCallback(() => playPreset(SOUND_PRESETS.error), [playPreset]);
    const playHint        = useCallback(() => playPreset(SOUND_PRESETS.hint), [playPreset]);
    const playVictory     = useCallback(() => playPreset(SOUND_PRESETS.victory), [playPreset]);
    const playDefeat      = useCallback(() => playPreset(SOUND_PRESETS.defeat), [playPreset]);

    return {
        isMuted,
        toggleSound,
        playCorrect,
        playError,
        playHint,
        playVictory,
        playDefeat,
        playGameStart,
        playIntro,
        playButtonClick
    };
}
