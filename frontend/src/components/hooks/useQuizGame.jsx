import { useEffect, useState } from 'react';
import {
    getGoAnonymous,
    requestServerHint,
    abandonServerGame,
    startServerGame,
    submitServerAnswer,
} from '../../services/api';
import { useSoundEffects } from './useSoundEffects.js';
import {useAuth} from "../../context/AuthContext.jsx";

/**
 * Gère l'interface d'une partie, tandis que le backend reste la source de vérité.
 * Les questions et réponses arrivent une par une ; aucune solution n'est préchargée.
 */
export function useQuizGame() {
    const [gameState, setGameState] = useState('START');
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [gameId, setGameId] = useState(null);
    const {user} = useAuth()
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(() => Number(user?.best_score ?? 0));
    const [previousHighScore, setPreviousHighScore] = useState(() => Number(user?.best_score ?? 0));
    const [hintsRemaining, setHintsRemaining] = useState(3);
    const [showHint, setShowHint] = useState(false);
    const [disabledOptions, setDisabledOptions] = useState([]);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isCorrect, setIsCorrect] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [textInput, setTextInput] = useState('');
    const [correctQuestions, setCorrectQuestions] = useState(0);
    const [experienceBreakdown, setExperienceBreakdown] = useState(null);
    const [scoreBreakdown, setScoreBreakdown] = useState(null);
    const [streakBonus, setStreakBonus] = useState(0);
    const [scoreDelta, setScoreDelta] = useState(0);
    const [isAnonymous, setIsAnonymous] = useState(getGoAnonymous());
    const [isStarting, setIsStarting] = useState(false);
    const [startError, setStartError] = useState('');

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
        playVictory,
    } = useSoundEffects();

    const currentQuestion = questions[currentIndex];

    // Le record officiel vient du profil Django, jamais du stockage local du navigateur.
    useEffect(() => {
        const serverBestScore = Number(user?.best_score ?? 0);
        setHighScore(serverBestScore);
        setPreviousHighScore(serverBestScore);
    }, [user?.best_score]);
    //
    // useEffect(() => {
    //     const syncUser = () => setUser(getStoredUser());
    //     window.addEventListener('quiz-user-updated', syncUser);
    //     return () => window.removeEventListener('quiz-user-updated', syncUser);
    // }, []);
    //
    useEffect(() => {
        const syncAnonymous = () => setIsAnonymous(getGoAnonymous());
        window.addEventListener('quiz-anonymous-updated', syncAnonymous);
        return () => window.removeEventListener('quiz-anonymous-updated', syncAnonymous);
    }, []);

    useEffect(() => {
        if (gameState !== 'PLAYING') return undefined;

        const handleBeforeUnload = (event) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [gameState]);

    const resetQuestionState = () => {
        setStreakBonus(0);
        setScoreDelta(0);
        setShowHint(false);
        setDisabledOptions([]);
        setSelectedOption(null);
        setIsCorrect(null);
        setFeedback(null);
        setTextInput('');
    };

    /** Demande au serveur une nouvelle session ; il n'y a pas de fallback non vérifié. */
    const startGame = async () => {
        if (isStarting) return;
        setIsStarting(true);
        setStartError('');
        try {
            const game = await startServerGame();
            playGameStart();
            setGameId(game.game_id);
            setQuestions([game.question]);
            setCurrentIndex(0);
            setScore(Number(game.score));
            setHintsRemaining(3);
            setCorrectQuestions(0);
            setExperienceBreakdown(null);
            setScoreBreakdown(null);
            setPreviousHighScore(highScore);
            setIsAnonymous(!localStorage.getItem('access_token'));
            resetQuestionState();
            setGameState('PLAYING');
        } catch (error) {
            setStartError(error.message || 'Impossible de démarrer la partie. Vérifie ta connexion.');
        } finally {
            setIsStarting(false);
        }
    };

    /** Abandonne la session en cours ; son score incomplet ne sera pas enregistré. */
    const quitGame = () => {
        playButtonClick();
        if (gameId && currentQuestion) {
            abandonServerGame(gameId).catch((error) => {
                console.error("Impossible de confirmer l'abandon côté serveur :", error);
            });
        }
        setGameState('START');
        setQuestions([]);
        setCurrentIndex(0);
        setScore(0);
        setHintsRemaining(3);
        setCorrectQuestions(0);
        setExperienceBreakdown(null);
        setScoreBreakdown(null);
        setSelectedOption(null);
        setFeedback(null);
        setGameId(null);
        resetQuestionState();
    };

    /** Demande un indice au serveur, qui applique aussi la pénalité et retire des choix. */
    const triggerHint = async () => {
        if (showHint || hintsRemaining <= 0 || selectedOption !== null || !currentQuestion) return;
        try {
            const result = await requestServerHint(gameId, currentQuestion.question_code);
            playHint();
            setHintsRemaining((remaining) => remaining - 1);
            setScore(Number(result.score));
            setScoreDelta(Number(result.score_delta) || 0);
            setDisabledOptions(result.disabled_options || []);
            setQuestions((previous) => previous.map((question, index) => (
                index === currentIndex
                    ? { ...question, hint: result.hint }
                    : question
            )));
            setShowHint(true);
        } catch (error) {
            setFeedback({
                type: 'ERROR',
                message: error.message || 'Impossible de récupérer l’indice. Réessaie.',
            });
        }
    };

    /** Soumet une seule réponse ; le serveur calcule le résultat et le score final. */
    const submitAnswer = async (userAnswer) => {
        if (selectedOption !== null || !userAnswer?.trim() || !currentQuestion) return;
        setSelectedOption(userAnswer);
        setFeedback(null);

        try {
            const result = await submitServerAnswer(
                gameId,
                currentQuestion.question_code,
                userAnswer,
            );
            const answeredQuestion = {
                ...currentQuestion,
                answer: result.correct_answer,
            };
            setQuestions((previous) => previous.map((question, index) => (
                index === currentIndex ? answeredQuestion : question
            )));
            setIsCorrect(result.is_correct);
            setStreakBonus(Number(result.streak_bonus) || 0);
            setScoreDelta(Number(result.score_delta) || 0);
            setScore(Number(result.score));
            if (result.is_correct) {
                playCorrect();
                setCorrectQuestions((count) => count + 1);
                setFeedback({
                    type: 'SUCCESS',
                    message: result.retry
                        ? 'Cette réponse avait déjà été enregistrée.'
                        : `✅ +${result.score_delta ?? 80} points ! Bien joué !`,
                });
            } else {
                playError();
                setFeedback({
                    type: 'ERROR',
                    message: result.retry
                        ? 'Cette réponse avait déjà été enregistrée.'
                        : `❌ Raté ! La réponse était : ${result.correct_answer} ${result.score_delta ?? -20} points`,
                });
            }

            window.setTimeout(() => {
                if (result.game_completed) {
                    const finalScore = Number(result.score);
                    setScore(finalScore);
                    setExperienceBreakdown(result.experience_breakdown);
                    setScoreBreakdown(result.score_breakdown || null);
                    setPreviousHighScore(highScore);
                    if (result.score_saved) {
                        setHighScore((record) => Math.max(record, finalScore));
                    }
                    if (result.score_saved && finalScore > highScore) playVictory();
                    else playDefeat();
                    setGameState('FINISHED');
                    setGameId(null);
                    return;
                }

                setQuestions((previous) => [...previous, result.next_question]);
                setCurrentIndex((index) => index + 1);
                resetQuestionState();
            }, 1800);
        } catch (error) {
            setSelectedOption(null);
            setFeedback({
                type: 'ERROR',
                message: error.message || 'Réponse non vérifiée. Vérifie la connexion et réessaie.',
            });
        }
    };

    return {
        gameState,
        questions,
        currentQuestion,
        currentIndex,
        totalQuestions: gameState === 'START' ? 10 : Math.max(questions.length, 10),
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
        user,
        correctQuestions,
        experienceBreakdown,
        scoreBreakdown,
        streakBonus,
        scoreDelta,
        corectQuestions: correctQuestions,
        isMuted,
        toggleSound,
        playVictory,
        playError,
        playDefeat,
        playButtonClick,
        playGameStart,
        playIntro,
        isGoAnonymous: isAnonymous,
        isStarting,
        startError,
    };
}
