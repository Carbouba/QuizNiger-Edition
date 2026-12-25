import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import ProgressBar from '../ui/ProgressBar';
import QuestionCard from '../ui/QuestionCard';
import OptionButton from '../ui/OptionButton';
import TextInputField from '../ui/TextInputField';
import HintButton from '../ui/HintButton';
import FeedbackToast from '../ui/FeedbackToast';
import QuitGameModal from '../ui/QuitGameModal';
import StreakCelebration from '../ui/StreakCelebration';

export default function QuizScreen({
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
    streakBonus = 0,
    scoreDelta = 0,
    feedback,
    textInput,
    onTextInputChange,
    onTriggerHint,
    onSubmitAnswer,
    onQuit,
    user,
    quitSound,
    toggleSound,
    isMuted,
    onBouttonClick, isAnonymous
}) {
    const [isQuitModalOpen, setIsQuitModalOpen] = useState(false);
    const prefersReducedMotion = useReducedMotion();

    if (!currentQuestion) return null;

    const isLocked = selectedOption !== null;
    const isPending = isLocked && isCorrect === null;

    return (
        <motion.div
            key="playing"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="w-full max-w-2xl mx-auto px-3 sm:px-4 pb-8 relative"
        >
            {/* Feedback Toast discret en haut */}
            <FeedbackToast feedback={feedback} />

            <div className="mb-3 flex justify-end">
                <Link to="/guide" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-[11px] font-bold text-slate-600 shadow-sm hover:text-qn-terracotta">
                    Règles du jeu <span aria-hidden="true">ⓘ</span>
                </Link>
            </div>

            {/* Barre de statut du jeu (Quitter 3D rouge, progression, score et son) */}
            <ProgressBar
                currentIndex={currentIndex}
                totalQuestions={totalQuestions}
                score={displayedScore}
                scoreDelta={scoreDelta}
                highScore={highScore}
                onOpenQuitModal={() => setIsQuitModalOpen(true)}
                user={user}
                toggleSound={toggleSound}
                isMuted={isMuted}
                onBouttonClick={onBouttonClick}
            />

            <StreakCelebration bonus={streakBonus} />

            {/* Carte Question Sahelo-Royal */}
            <QuestionCard
                question={currentQuestion}
                showHint={showHint}
            />

            {/* Bouton d'indice placé au-dessus des choix de réponses (comme dans les maquettes) */}
            <HintButton
                hintsRemaining={hintsRemaining}
                showHint={showHint}
                isLocked={isLocked}
                onTriggerHint={onTriggerHint}
            />

            {/* Options QCM ou saisie libre */}
            {currentQuestion.options && currentQuestion.options.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                    {currentQuestion.options.map((option, idx) => (
                        <OptionButton
                            key={`${currentIndex}-${idx}`}
                            option={option}
                            index={idx}
                            correctAnswer={currentQuestion.answer}
                            selectedOption={selectedOption}
                            isCorrect={isCorrect}
                            isPending={isPending}
                            isDisabled={disabledOptions.includes(idx)}
                            onSelect={onSubmitAnswer}
                        />
                    ))}
                </div>
            ) : (
                <div className="mb-4">
                    <TextInputField
                        value={textInput}
                        onChange={onTextInputChange}
                        onSubmit={onSubmitAnswer}
                        isLocked={isLocked}
                        isCorrect={isCorrect}
                    />
                </div>
            )}

            {/* Modale d'abandon avec bouton sécurisé 3D vert */}
            <QuitGameModal
                isOpen={isQuitModalOpen}
                indx={currentIndex}
                totalQestions={totalQuestions}
                onQuit={onQuit}
                onCancelQuit={() => setIsQuitModalOpen(false)}
                quitSound={quitSound}
                onBouttonClick={onBouttonClick}
            />
        </motion.div>
    );
}
