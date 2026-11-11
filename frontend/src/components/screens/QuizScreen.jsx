import React, {useState} from 'react';
import { motion } from 'motion/react';
import ProgressBar from '../ui/ProgressBar';
import QuestionCard from '../ui/QuestionCard';
import OptionButton from '../ui/OptionButton';
import TextInputField from '../ui/TextInputField';
import HintButton from '../ui/HintButton';
import FeedbackToast from '../ui/FeedbackToast';
import {QuitGameModal} from "../ui/QuitGameModal.jsx";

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
                                       feedback,
                                       textInput,
                                       onTextInputChange,
                                       onTriggerHint,
                                       onSubmitAnswer,
                                       onQuit, user,
                                       quitSound, toggleSound, isMuted, onBouttonClick
                                   }) {
    if (!currentQuestion) return null;

    const isLocked = selectedOption !== null;
    const [onOpenQuitModal, setOnOpenQuitModal] = useState(false)

    return (
        <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full max-w-3xl mx-auto px-2 relative"
        >
            {/* Toast Feedback discret */}
            <FeedbackToast feedback={feedback} />

            {/* En-tête style Trivia (Avatar, scores, points indicateurs, quitter) */}
            <ProgressBar
                currentIndex={currentIndex}
                totalQuestions={totalQuestions}
                score={displayedScore}
                highScore={highScore}
                onOpenQuitModal={() => setOnOpenQuitModal(true)}
                user={user}
                toggleSound={toggleSound}
                isMuted={isMuted}
                onBouttonClick={onBouttonClick}
            />

            {/* Intitulé de la question */}
            <QuestionCard
                question={currentQuestion}
                showHint={showHint}
            />

            {/* Options en grille 2x2 (comme dans l'image de référence) */}
            {currentQuestion.options && currentQuestion.options.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-6">
                    {currentQuestion.options.map((option, idx) => (
                        <OptionButton
                            key={option}
                            option={option}
                            index={idx}
                            correctAnswer={currentQuestion.answer}
                            selectedOption={selectedOption}
                            isCorrect={isCorrect}
                            isDisabled={disabledOptions.includes(idx)}
                            onSelect={onSubmitAnswer}
                        />
                    ))}
                </div>
            ) : (
                <div className="mb-6">
                    <TextInputField
                        value={textInput}
                        onChange={onTextInputChange}
                        onSubmit={onSubmitAnswer}
                        isLocked={isLocked}
                        isCorrect={isCorrect}
                    />
                </div>
            )}

            {/* Bouton d'indice contextuel discret */}
            <HintButton
                hintsRemaining={hintsRemaining}
                showHint={showHint}
                isLocked={isLocked}
                onTriggerHint={onTriggerHint}
            />
            <QuitGameModal
                totalQestions={totalQuestions}
                indx={currentIndex}
                onQuit={onQuit}
                isOpen={onOpenQuitModal}
                onCancelQuit={() => setOnOpenQuitModal(false)}
                quitSound={quitSound}
                onBouttonClick={onBouttonClick}
            />
        </motion.div>

    );
}
