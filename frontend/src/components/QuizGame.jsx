import { useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { useQuizGame } from './hooks/useQuizGame.jsx';
import StartScreen from './screens/StartScreen';
import QuizScreen from './screens/QuizScreen';
import ResultScreen from './screens/ResultScreen';
import {getAccessToken} from "../services/auth.js";

/**
 * QuizGame : Composant racine du jeu QuizNiger Édition
 * Orchestre les 3 écrans selon la machine à états de useQuizGame
 */
export default function QuizGame() {
    const {
        gameState,
        currentQuestion,
        currentIndex,
        totalQuestions,
        displayedScore,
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
        submitAnswer, user,
        previousHighScore, playError, toggleSound, isMuted, playIntro, playButtonClick, isGoAnonymous,
        isStarting, startError, correctQuestions, experienceBreakdown, scoreBreakdown, streakBonus, scoreDelta
    } = useQuizGame();

    // Masquer le Header global pendant la phase active de jeu (QuizScreen)
    useEffect(() => {
        if (gameState === 'PLAYING') {
            document.body.classList.add('is-game-playing');
        } else {
            document.body.classList.remove('is-game-playing');
        }
        return () => {
            document.body.classList.remove('is-game-playing');
        };
    }, [gameState]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <AnimatePresence mode="wait">

                {/* 1. Écran d'accueil */}
                {gameState === 'START' && (
                    <StartScreen
                        key="start"
                        highScore={highScore}
                        onStart={startGame}
                        onQuit={quitGame}
                        user={user}
                        onBouttonClick={playButtonClick}
                        intro={playIntro}
                        isAnonymous={isGoAnonymous}
                        isLoading={isStarting}
                        errorMessage={startError}
                        isAuthenticated={Boolean(getAccessToken())}
                    />
                )}

                {/* 2. Écran de jeu */}
                {gameState === 'PLAYING' && (
                    <QuizScreen
                        key="quiz"
                        currentQuestion={currentQuestion}
                        currentIndex={currentIndex}
                        totalQuestions={totalQuestions}
                        displayedScore={displayedScore}
                        highScore={highScore}
                        hintsRemaining={hintsRemaining}
                        showHint={showHint}
                        disabledOptions={disabledOptions}
                        selectedOption={selectedOption}
                        isCorrect={isCorrect}
                        streakBonus={streakBonus}
                        scoreDelta={scoreDelta}
                        feedback={feedback}
                        textInput={textInput}
                        onTextInputChange={setTextInput}
                        onTriggerHint={triggerHint}
                        onSubmitAnswer={submitAnswer}
                        onQuit={quitGame}
                        user={user}
                        quitSound={playError}
                        toggleSound={toggleSound}
                        isMuted={isMuted}
                        onBouttonClick={playButtonClick}
                        isAnonymous={isGoAnonymous}
                    />
                )}

                {/* 3. Écran final de résultats */}
                {gameState === 'FINISHED' && (
                    <ResultScreen
                        key="result"
                        finalScore={displayedScore}
                        hintsRemaining={hintsRemaining}
                        highScore={highScore}
                        onRestart={startGame}
                        user={user}
                        previousScore={previousHighScore}
                        correctQuestions={correctQuestions}
                        experienceBreakdown={experienceBreakdown}
                        scoreBreakdown={scoreBreakdown}
                        totalQuestions={totalQuestions}
                        onBouttonClick={playButtonClick}
                        isAnonymous={isGoAnonymous}
                    />
                )}

            </AnimatePresence>
        </div>
    );
}
