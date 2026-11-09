import { useState, useEffect } from 'react';
import {getTenRandomQuestions, shuffleArray} from "../../data/questions.js";
import { saveScore, getStoredHighScore, getStoredUser, saveUser } from '../../services/api';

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
    const [user, setUser] = useState(null)

    // Score réel (peut être négatif en cours de partie, mais affiché >= 0)
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);

    // Gestion des indices
    const [hintsRemaining, setHintsRemaining] = useState(3);
    const [showHint, setShowHint] = useState(false);
    const [disabledOptions, setDisabledOptions] = useState([]);

    // Gestion de la réponse en cours
    const [selectedOption, setSelectedOption] = useState(null);
    const [isCorrect, setIsCorrect] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [textInput, setTextInput] = useState('');

    // Initialisation du meilleur score persistant
    useEffect(() => {
        setHighScore(getStoredHighScore());
    }, []);

    // Initilisation du profile de l'utilisateur en memoire
    useEffect(() => {
        setUser(getStoredUser())
    }, [])

    /**
     * Lance une nouvelle partie avec 10 questions uniques aléatoires
     */
    const startGame = () => {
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
    };

    /**
     * Quitte ou abandonne la partie en cours pour revenir à l'écran d'accueil
     */
    const quitGame = () => {
        setGameState('START');
        setSelectedOption(null);
        setFeedback(null);
    };

    /**
     * Déclenche un indice (-0.5 point, 3 max par partie)
     */
    const triggerHint = () => {
        if (showHint || hintsRemaining <= 0 || selectedOption !== null) return;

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
            setFeedback({ type: 'SUCCESS', message: '✅ +1.5 point ! Bien joué !' });
        } else {
            nextScore -= 1;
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

        setScore(finalScore);
        setGameState('FINISHED');

        // Sauvegarde persistante (localStorage et/ou Django)
        saveScore(finalScore, hintsRemaining);

        if (finalScore > highScore) {
            setHighScore(finalScore);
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
        user
    };
}
