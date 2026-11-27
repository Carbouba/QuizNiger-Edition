import { useState, useEffect } from 'react';
import {getTenRandomQuestions, shuffleArray} from "../../data/questions.js";
import { saveScore, getStoredHighScore, getStoredUser, saveUser, getGoAnonymous, saveGoAnonymousa } from '../../services/api';
import {useSoundEffects} from "./useSoundEffects.js";

/**
 * Hook personnalisé useQuizGame
 * Centralise l'état et toutes les règles métier du jeu "QuizNiger Édition"
 */
export function useQuizGame() {
    // 'START' | 'PLAYING' | 'FINISHED'
    const [gameState, setGameState] = useState('START');
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    // Recuperation des données de l'utilisateur
    const [user, setUser] = useState(() => getStoredUser())

    // Score réel (peut être négatif en cours de partie, mais affiché >= 0)
    const [score, setScore] = useState(0);
    // Initialisation du meilleur score persistant
    const [highScore, setHighScore] = useState(0);
    const [previousHighScore, setPreviousHighScore] = useState(0);
    // const previousScore = getStoredHighScore()

// Gestion des sons complets
    const {
        isMuted,
        toggleSound,
        playButtonClick,
        playIntro,
        playGameStart,
        playDefeat,
        playCorrect,
        playError,
        playHint,
        playVictory
    } = useSoundEffects()


    // Gestion des indices
    const [hintsRemaining, setHintsRemaining] = useState(3);
    const [showHint, setShowHint] = useState(false);
    const [disabledOptions, setDisabledOptions] = useState([]);

    // Gestion de la réponse en cours
    const [selectedOption, setSelectedOption] = useState(null);
    const [isCorrect, setIsCorrect] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [textInput, setTextInput] = useState('');
    const [corectQuestions, setCorectQuestion] = useState(0)
    const [isGoAnonymous, setIsGoAnonymous] = useState('')

    // Fonction qui verifie si l'utilisateur souhaite jouer anonymement
    useEffect(() => {
        setIsGoAnonymous(getGoAnonymous())
    }, [])

    // Initialisation du meilleur score persistant
    useEffect(() => {
        const storedHighScore = getStoredHighScore();
        setHighScore(storedHighScore);
        setPreviousHighScore(storedHighScore);
    }, []);

    // Fonction qui verifie et ecoute un evenement beforunload()
    useEffect(() => {
        // Si gameState n'est pas 'PLAYING' return immediatement
        if (gameState !== 'PLAYING'){
            return
        }

        // Fonction declanché quand l'utilisateur tente de quitté ou de rafraichir la page
        const handleBeforUnload = (event) => {
            event.preventDefault()
            event.returnValue = ''
            return ''
        }

        window.addEventListener('beforeunload', handleBeforUnload)

        // Netoyage quand le composant se demonte ou que gameState change
        return () => window.removeEventListener('beforeunload', handleBeforUnload)
    }, [gameState])


    /**
     * Lance une nouvelle partie avec 10 questions uniques aléatoires
     */
    const startGame = () => {
        playGameStart()
        const selectedTen = getTenRandomQuestions();
        setQuestions(selectedTen);
        setCurrentIndex(0);
        setScore(0);
        setHintsRemaining(3);
        setShowHint(false);
        setDisabledOptions([]);
        setSelectedOption(null);
        setIsCorrect(null);
        setFeedback(null);
        setTextInput('');
        setGameState('PLAYING');
        setCorectQuestion(0)
    };

    /**
     * Quitte ou abandonne la partie en cours pour revenir à l'écran d'accueil
     */
    const quitGame = () => {
        playButtonClick()
        setGameState('START');
        setSelectedOption(null);
        setFeedback(null);
    };

    /**
     * Déclenche un indice (-0.5 point, 3 max par partie)
     */
    const triggerHint = () => {
        if (showHint || hintsRemaining <= 0 || selectedOption !== null) return;

        // Son au declanchement d'un indice
        playHint()
        setHintsRemaining((prev) => prev - 1);
        setScore((prev) => prev - 0.5);
        setShowHint(true);

        const currentQ = questions[currentIndex];

        // Pour un QCM : masque 2 mauvaises options aléatoires
        if (currentQ?.options && currentQ.options.length > 0) {
            const wrongIndices = currentQ.options
            .map((opt, idx) => (opt.trim().toLowerCase() !== currentQ.answer.trim().toLowerCase() ? idx : -1))
            .filter((idx) => idx !== -1);

            const toHide = shuffleArray(wrongIndices).slice(0, 2);
            setDisabledOptions(toHide);
        }
    };

    /**
     * Vérifie la réponse du joueur
     */
    const submitAnswer = (userAnswer) => {
        if (selectedOption !== null || !userAnswer) return;

        const currentQ = questions[currentIndex];
        setSelectedOption(userAnswer);

        const isAnswerCorrect = userAnswer.trim().toLowerCase() === currentQ.answer.trim().toLowerCase();
        setIsCorrect(isAnswerCorrect);

        let nextScore = score;
        if (isAnswerCorrect) {
            nextScore += 1.5;
            // Son pour une bonne reponse
            playCorrect()
            setCorectQuestion(corectQuestions + 1)
            setFeedback({ type: 'SUCCESS', message: '✅ +1.5 point ! Bien joué !' });
        } else {
            nextScore -= 1;
            // son pour une mauvaise reponse
            playError()
            setFeedback({ type: 'ERROR', message: `❌ Raté ! La réponse était : ${currentQ.answer}` });
        }
        setScore(nextScore);

        // Transition après 1.8 seconde
        setTimeout(() => {
            if (currentIndex < questions.length - 1) {
                setCurrentIndex((prev) => prev + 1);
                setSelectedOption(null);
                setIsCorrect(null);
                setFeedback(null);
                setShowHint(false);
                setDisabledOptions([]);
                setTextInput('');
            } else {
                finishGame(nextScore);
            }
        }, 1800);
    };

    /**
     * Clôture de la partie : calcul du bonus +2 si zéro indice utilisé
     */
    const finishGame = (finalCalculatedScore) => {

        let finalScore = Math.max(0, finalCalculatedScore);

        // Bonus "Zéro Indice" : +2 points si les 3 indices sont intacts
        const gotBonus = hintsRemaining === 3;
        if (gotBonus) {
            finalScore += 2;
        }

        setPreviousHighScore(highScore);

        // On compare avec le record stocké (highScore)
        const hasWon = finalScore > highScore || (highScore === 0 && finalScore > 0)

        if (hasWon){
            playVictory()
        }else {
            playDefeat()
        }

        setScore(finalScore);
        setGameState('FINISHED');

        // Sauvegarde persistante (localStorage)
        if (isGoAnonymous === false) {
            saveScore(finalScore, hintsRemaining);

        if (finalScore > highScore) {
            setHighScore(finalScore);
        }
        }

    };

    return {
        gameState,
        questions,
        currentQuestion: questions[currentIndex],
        currentIndex,
        totalQuestions: questions.length,
        score,
        displayedScore: Math.max(0, score),
        highScore,
        previousHighScore,
        hintsRemaining,
        showHint,
        disabledOptions,
        selectedOption,
        isCorrect,
        feedback,
        textInput,
        setTextInput,
        startGame,
        quitGame,
        triggerHint,
        submitAnswer,
        user, corectQuestions,
        isMuted, toggleSound, playVictory, playError, playDefeat, playButtonClick, playGameStart, playIntro,
        isGoAnonymous
    };
}
