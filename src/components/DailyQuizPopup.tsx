import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, X, ChevronRight, Trophy, Coins, Sparkles, CheckCircle2, XCircle, Zap, Clock } from 'lucide-react';
import { QuizQuestion, QuizSubmitResult } from '../types';

interface DailyQuizPopupProps {
  quizCompleted: boolean;
  onQuizComplete: () => void;
}

type QuizState = 'notification' | 'playing' | 'reviewing' | 'results';

const DailyQuizPopup: React.FC<DailyQuizPopupProps> = ({ quizCompleted, onQuizComplete }) => {
  const [state, setState] = useState<QuizState>('notification');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Array<{ questionId: number; selectedIndex: number }>>([]);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [revealCorrect, setRevealCorrect] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  // Show notification after a short delay if quiz not completed
  useEffect(() => {
    if (!quizCompleted) {
      const timer = setTimeout(() => setShowNotification(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [quizCompleted]);

  // Countdown timer per question
  useEffect(() => {
    if (state !== 'playing' || revealCorrect) return;
    if (timeLeft <= 0) {
      handleAnswer(-1); // Auto-submit wrong if time runs out
      return;
    }
    const interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [state, timeLeft, revealCorrect]);

  const startQuiz = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/quiz/daily');
      if (!res.ok) {
        const err = await res.json();
        console.error(err);
        return;
      }
      const data = await res.json();
      setQuestions(data.questions);
      setCurrentIndex(0);
      setAnswers([]);
      setSelectedIndex(null);
      setRevealCorrect(false);
      setTimeLeft(30);
      setState('playing');
    } catch (err) {
      console.error('Failed to start quiz', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = useCallback((index: number) => {
    if (revealCorrect) return;
    setSelectedIndex(index);
    setRevealCorrect(true);

    const currentQ = questions[currentIndex];
    const newAnswers = [...answers, { questionId: currentQ.id, selectedIndex: index }];
    setAnswers(newAnswers);

    // Show correct/incorrect for 1.5s then advance
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
        setSelectedIndex(null);
        setRevealCorrect(false);
        setTimeLeft(30);
      } else {
        submitQuiz(newAnswers);
      }
    }, 1500);
  }, [revealCorrect, questions, currentIndex, answers]);

  const submitQuiz = async (finalAnswers: Array<{ questionId: number; selectedIndex: number }>) => {
    try {
      setState('results');
      const res = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      const data: QuizSubmitResult = await res.json();
      setResult(data);
      onQuizComplete();
    } catch (err) {
      console.error('Failed to submit quiz', err);
    }
  };

  const closeAll = () => {
    setState('notification');
    setShowNotification(false);
  };

  // Don't render if quiz already completed and no active quiz
  if (quizCompleted && state === 'notification') return null;

  return (
    <>
      {/* Notification Banner */}
      <AnimatePresence>
        {showNotification && state === 'notification' && !quizCompleted && (
          <motion.div
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="fixed top-24 right-6 z-[90] max-w-sm"
            id="quiz-notification"
          >
            <div className="relative overflow-hidden rounded-2xl border border-purple-200 bg-white shadow-2xl shadow-purple-500/10">
              {/* Animated gradient top bar */}
              <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-amber-400" />

              <div className="p-5">
                <div className="flex items-start gap-4">
                  {/* Pulsing icon */}
                  <div className="relative">
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-purple-500/30"
                    >
                      <Brain className="w-6 h-6 text-white" />
                    </motion.div>
                    <motion.div
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute inset-0 rounded-xl bg-purple-500/20"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 text-sm">🧠 Daily Eco Quiz!</h3>
                    <p className="text-slate-500 text-xs mt-0.5">
                      Test your sustainability knowledge and earn up to <span className="font-bold text-amber-600">35 EcoCoins</span>
                    </p>
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={startQuiz}
                        disabled={loading}
                        className="bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:from-purple-700 hover:to-fuchsia-700 transition-all shadow-md shadow-purple-500/25 flex items-center gap-1.5 disabled:opacity-50"
                        id="quiz-start-btn"
                      >
                        {loading ? 'Loading...' : 'Take Quiz'}
                        {!loading && <ChevronRight className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => setShowNotification(false)}
                        className="text-slate-400 hover:text-slate-600 text-xs font-medium px-2 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        Later
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowNotification(false)}
                    className="text-slate-300 hover:text-slate-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quiz Modal Overlay */}
      <AnimatePresence>
        {(state === 'playing' || state === 'results') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
              onClick={state === 'results' ? closeAll : undefined}
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
            >
              {/* Playing State */}
              {state === 'playing' && questions.length > 0 && (
                <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 text-white">
                  {/* Header */}
                  <div className="px-6 pt-6 pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Brain className="w-5 h-5 text-purple-400" />
                        <span className="text-sm font-bold text-purple-300">Daily Eco Quiz</span>
                      </div>
                      <div className="flex items-center gap-3">
                        {/* Timer */}
                        <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${timeLeft <= 10 ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/70'}`}>
                          <Clock className="w-3 h-3" />
                          {timeLeft}s
                        </div>
                        <span className="text-xs text-white/50 font-medium">
                          {currentIndex + 1} / {questions.length}
                        </span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${((currentIndex + (revealCorrect ? 1 : 0)) / questions.length) * 100}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full"
                      />
                    </div>
                  </div>

                  {/* Question */}
                  <div className="px-6 pb-3">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.3 }}
                      >
                        {/* Category badge */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-full">
                            {questions[currentIndex].category}
                          </span>
                          <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${
                            questions[currentIndex].difficulty === 'easy'
                              ? 'text-emerald-400 bg-emerald-500/10'
                              : questions[currentIndex].difficulty === 'hard'
                              ? 'text-red-400 bg-red-500/10'
                              : 'text-amber-400 bg-amber-500/10'
                          }`}>
                            {questions[currentIndex].difficulty}
                          </span>
                        </div>

                        <h2 className="text-lg font-bold leading-snug">
                          {questions[currentIndex].question}
                        </h2>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Options */}
                  <div className="px-6 pb-6 space-y-3">
                    {questions[currentIndex].options.map((option, idx) => {
                      const isSelected = selectedIndex === idx;
                      const isCorrect = revealCorrect && idx === questions[currentIndex]?.id
                        ? false // We don't have correctIndex on client
                        : false;

                      let optionStyle = 'bg-white/[0.06] border-white/[0.08] hover:bg-white/[0.12] hover:border-white/[0.15]';

                      if (revealCorrect) {
                        // We need to compare — but we don't have correct_index on client
                        // The result will come after submission, so we just show selected state
                        if (isSelected) {
                          optionStyle = 'bg-purple-500/20 border-purple-500/40 ring-1 ring-purple-500/30';
                        } else {
                          optionStyle = 'bg-white/[0.03] border-white/[0.05] opacity-50';
                        }
                      }

                      return (
                        <motion.button
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          onClick={() => !revealCorrect && handleAnswer(idx)}
                          disabled={revealCorrect}
                          className={`w-full text-left px-5 py-4 rounded-xl border transition-all duration-200 flex items-center gap-3 group ${optionStyle}`}
                        >
                          <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected && revealCorrect
                              ? 'bg-purple-500 text-white'
                              : 'bg-white/10 text-white/60 group-hover:bg-white/20'
                          }`}>
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="text-sm font-medium">{option}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Coins indicator */}
                  <div className="px-6 pb-6">
                    <div className="flex items-center justify-center gap-2 text-xs text-white/40">
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      <span>5 EcoCoins per correct answer + 10 bonus for perfect score</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Results State */}
              {state === 'results' && (
                <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 text-white p-8 text-center">
                  {!result ? (
                    <div className="py-12">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-10 h-10 border-3 border-purple-500/30 border-t-purple-500 rounded-full mx-auto"
                      />
                      <p className="text-white/60 mt-4 text-sm">Calculating your score...</p>
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      {/* Trophy */}
                      <motion.div
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.3 }}
                        className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-amber-400 to-amber-600 shadow-2xl shadow-amber-500/30"
                      >
                        <Trophy className="w-10 h-10 text-white" />
                      </motion.div>

                      <h2 className="text-2xl font-black mb-1">
                        {result.perfectScore ? '🎉 Perfect Score!' : result.score >= 3 ? '🌟 Great Job!' : 'Keep Learning!'}
                      </h2>
                      <p className="text-white/50 text-sm mb-8">
                        You answered {result.score} out of {result.totalQuestions} correctly
                      </p>

                      {/* Score visual */}
                      <div className="flex justify-center gap-2 mb-8">
                        {Array.from({ length: result.totalQuestions }).map((_, i) => (
                          <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5 + i * 0.1 }}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                              result.results[i]?.correct
                                ? 'bg-emerald-500/20 border border-emerald-500/30'
                                : 'bg-red-500/20 border border-red-500/30'
                            }`}
                          >
                            {result.results[i]?.correct ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-400" />
                            )}
                          </motion.div>
                        ))}
                      </div>

                      {/* Coins earned */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1 }}
                        className="inline-flex items-center gap-3 bg-amber-500/15 border border-amber-500/20 rounded-2xl px-6 py-4 mb-8"
                      >
                        <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                          <Coins className="w-5 h-5 text-amber-400" />
                        </div>
                        <div className="text-left">
                          <p className="text-xs text-amber-300/70 font-medium">EcoCoins Earned</p>
                          <p className="text-2xl font-black text-amber-300">+{result.coinsEarned}</p>
                        </div>
                        {result.perfectScore && (
                          <div className="flex items-center gap-1 bg-amber-400/20 rounded-lg px-2 py-1">
                            <Zap className="w-3.5 h-3.5 text-amber-300" />
                            <span className="text-[10px] font-bold text-amber-300">BONUS</span>
                          </div>
                        )}
                      </motion.div>

                      <div>
                        <button
                          onClick={closeAll}
                          className="bg-white text-slate-900 font-bold px-8 py-3 rounded-xl hover:bg-white/90 transition-all shadow-lg text-sm"
                          id="quiz-close-btn"
                        >
                          Continue
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default DailyQuizPopup;
