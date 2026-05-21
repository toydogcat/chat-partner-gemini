import React, { useState, useEffect } from 'react';
import { PracticeQuiz, PracticeQuestion } from '../types';
import { HelpCircle, ChevronRight, CheckCircle2, XCircle, ArrowRight, RotateCw, Sparkles, X, ChevronLeft } from 'lucide-react';
import { generatePractice } from '../lib/gemini';

interface PracticePanelProps {
  type: 'vocabulary' | 'grammar';
  languageName: string;
  goal: string;
  onClose: () => void;
}

export default function PracticePanel({ type, languageName, goal, onClose }: PracticePanelProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [quiz, setQuiz] = useState<PracticeQuiz | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      setQuiz(null);
      setCurrentIdx(0);
      setSelectedOption(null);
      setIsSubmitted(false);
      setScore(0);
      setShowHint(false);

      const result = await generatePractice({ type, language: languageName, goal });

      if (result.success && result.data) {
        setQuiz(result.data);
      } else {
        throw new Error('無法載入練習題。');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || '連線伺服器發生異常，請重試。');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, [type, languageName, goal]);

  const handleSelectOption = (index: number) => {
    if (isSubmitted) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isSubmitted || !quiz) return;
    setIsSubmitted(true);
    const correctIdx = quiz.questions[currentIdx].correctOptionIndex;
    if (selectedOption === correctIdx) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!quiz) return;
    setSelectedOption(null);
    setIsSubmitted(false);
    setShowHint(false);
    setCurrentIdx((prev) => prev + 1);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 bg-[#FDFBF7] text-[#3D3D3D]" id="practice-loading-panel">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-full border-4 border-[#E8DCCA] border-t-[#7D8F69] animate-spin"></div>
          <Sparkles className="w-6 h-6 text-[#D67D5F] absolute top-5 left-5 animate-pulse" />
        </div>
        <h3 className="text-xl font-serif font-semibold italic text-[#5A5A40]">正在為您生成專屬 AI 測驗...</h3>
        <p className="text-sm opacity-60 mt-2">根據語言「{languageName}」及學習目標「{goal}」量身訂製中</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 bg-[#FDFBF7] text-[#3D3D3D]" id="practice-error-panel">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <X className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="text-lg font-bold">載入錯誤</h3>
        <p className="text-sm opacity-70 mt-2 max-w-sm text-center">{errorMsg}</p>
        <button
          onClick={fetchQuiz}
          className="mt-6 px-6 py-3 bg-[#7D8F69] hover:bg-[#687a55] text-white font-medium rounded-xl flex items-center gap-2 shadow-sm transition-all"
          id="practice-retry-btn"
        >
          <RotateCw className="w-4 h-4" /> 重新加載
        </button>
      </div>
    );
  }

  if (!quiz || quiz.questions.length === 0) return null;

  const currentQuestion: PracticeQuestion = quiz.questions[currentIdx];
  const totalQuestions = quiz.questions.length;
  const isFinished = currentIdx >= totalQuestions;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#FDFBF7] overflow-hidden" id="practice-interaction-panel">
      {/* Top bar header */}
      <header className="h-20 border-b border-[#E8DCCA] flex items-center justify-between px-4 sm:px-10 bg-white/40 shrink-0">
        <div className="min-w-0 pr-2">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#D67D5F] block truncate" id="practice-type-tag">
            {type === 'vocabulary' ? '🔤 VOCABULARY CHALLENGE' : '⚖️ GRAMMAR FOCUS'}
          </span>
          <h2 className="text-sm sm:text-lg font-serif italic text-[#7D8F69] font-bold truncate">{quiz.title}</h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-[#F2EDE4] text-[#5A5A40] rounded-full transition-all shrink-0"
          title="返回對話"
          id="practice-close-btn"
        >
          <X className="w-5 h-5 sm:w-6 h-6" />
        </button>
      </header>

      {/* Main Container Scrollable */}
      <div className="flex-grow overflow-y-auto p-4 sm:p-8 md:p-12 flex flex-col items-center">
        {currentIdx < totalQuestions ? (
          <div className="w-full max-w-2xl space-y-8" id="quiz-question-container">
            {/* Intro Header */}
            <div className="text-center">
              <p className="text-sm text-[#5A5A40] opacity-80 italic">{quiz.introduction}</p>
              {/* Progress dots */}
              <div className="flex justify-center items-center gap-2 mt-4" id="practice-progress-dots">
                {quiz.questions.map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === currentIdx
                        ? 'w-6 bg-[#7D8F69]'
                        : i < currentIdx
                        ? 'w-2 bg-[#7D8F69]/40'
                        : 'w-2 bg-[#E8DCCA]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Question card */}
            <div className="bg-white rounded-2xl border border-[#E8DCCA] p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex gap-3 justify-between items-start">
                <span className="text-xs font-bold uppercase tracking-widest text-[#D67D5F] bg-[#F2EDE4] px-3 py-1 rounded-full">
                  Question {currentIdx + 1} of {totalQuestions}
                </span>
                
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="text-xs text-[#7D8F69] hover:underline flex items-center gap-1 font-medium"
                  id="quiz-hint-btn"
                >
                  <HelpCircle className="w-4 h-4" /> 提示 Hint
                </button>
              </div>

              {/* Question statement */}
              <h3 className="text-xl font-bold text-[#3D3D3D] leading-relaxed select-text font-serif">
                {currentQuestion.questionText}
              </h3>

              {showHint && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-xs rounded-xl text-amber-800 leading-relaxed animate-fade-in" id="quiz-hint-content">
                  💡 <span className="font-semibold">提示：</span>{currentQuestion.hint}
                </div>
              )}

              {/* Multiple Options */}
              <div className="grid grid-cols-1 gap-3" id="quiz-options-grid">
                {currentQuestion.options.map((option, oIdx) => {
                  const isSelected = selectedOption === oIdx;
                  const isCorrect = oIdx === currentQuestion.correctOptionIndex;
                  
                  let optionStyle = 'border-[#E8DCCA] bg-white hover:bg-[#FDFBF7] text-[#5A5A40]';
                  let iconElement = null;

                  if (isSubmitted) {
                    if (isCorrect) {
                      optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium';
                      iconElement = <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
                    } else if (isSelected) {
                      optionStyle = 'border-rose-300 bg-rose-50 text-rose-900';
                      iconElement = <XCircle className="w-5 h-5 text-rose-500" />;
                    } else {
                      optionStyle = 'border-[#E8DCCA] opacity-50 bg-white text-[#5A5A40]';
                    }
                  } else if (isSelected) {
                    optionStyle = 'border-[#7D8F69] bg-[#7D8F69]/10 text-[#3D3D3D] font-medium ring-2 ring-[#7D8F69]';
                  }

                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(oIdx)}
                      className={`w-full px-5 py-4 rounded-xl border-2 text-left text-sm flex items-center justify-between transition-all ${optionStyle}`}
                      id={`quiz-option-${oIdx}`}
                    >
                      <span>{option}</span>
                      {iconElement}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next actions controls */}
            <div className="flex justify-between items-center bg-[#F9F6F0] p-4 rounded-2xl border border-[#E8DCCA]">
              <div className="text-xs text-[#5A5A40] opacity-80 font-medium">
                {isSubmitted ? (
                  selectedOption === currentQuestion.correctOptionIndex ? (
                    <span className="text-emerald-700 font-bold">🎉 太棒了，回答正確！</span>
                  ) : (
                    <span className="text-rose-700 font-bold">💡 沒關係，來看看詳解吧。</span>
                  )
                ) : (
                  <span>選擇答案後點擊「提交解答」</span>
                )}
              </div>

              {!isSubmitted ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedOption === null}
                  className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center gap-1 ${
                    selectedOption !== null
                      ? 'bg-[#7D8F69] hover:bg-[#687a55] text-white shadow-sm cursor-pointer'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                  id="quiz-submit-btn"
                >
                  提交解答 <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="px-5 py-2.5 bg-[#7D8F69] hover:bg-[#687a55] text-white rounded-xl font-medium text-sm transition-all flex items-center gap-1 shadow-sm"
                  id="quiz-next-btn"
                >
                  {currentIdx + 1 === totalQuestions ? '查看測驗結果' : '下一題'} <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Explanation expanded block */}
            {isSubmitted && (
              <div className="p-6 bg-white border border-[#E8DCCA] rounded-2xl shadow-sm space-y-2 animate-fade-in" id="quiz-explanation">
                <h4 className="font-semibold text-[#7D8F69] font-serif text-sm">💡 詳解 Explanation</h4>
                <p className="text-sm text-[#5A5A40] leading-relaxed select-text">{currentQuestion.explanation}</p>
              </div>
            )}
          </div>
        ) : (
          /* Finished Screen */
          <div className="w-full max-w-md bg-white border border-[#E8DCCA] rounded-3xl p-8 text-center space-y-6 shadow-sm my-auto" id="quiz-finished-screen">
            <div className="w-20 h-20 rounded-full bg-[#7D8F69]/10 text-4xl flex items-center justify-center mx-auto text-[#7D8F69]">
              🏆
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-serif italic text-[#7D8F69] font-bold">挑戰完成！</h3>
              <p className="text-sm opacity-60">Excellent work finishing today's quiz!</p>
            </div>

            {/* Score circle */}
            <div className="p-4 inline-block bg-[#F9F6F0] rounded-2xl border border-[#E8DCCA]">
              <span className="text-xs font-semibold text-[#5A5A40] uppercase tracking-wider block">您的測驗分數</span>
              <span className="text-4xl font-bold text-[#7D8F69] font-serif">{score}</span>
              <span className="text-sm text-[#5A5A40]/80"> / {totalQuestions}</span>
            </div>

            <p className="text-xs text-[#5A5A40] leading-relaxed max-w-sm mx-auto">
              對話式 AI 夥伴已經準備好了。您可以隨時回到對話中應用這些新學到的單字與語法！
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                onClick={fetchQuiz}
                className="flex-1 px-4 py-3 border-2 border-[#E8DCCA] hover:border-[#7D8F69] font-medium text-sm text-[#5A5A40] rounded-xl flex items-center justify-center gap-2 transition-all"
                id="quiz-restart-btn"
              >
                <RotateCw className="w-4 h-4" /> 再練一次
              </button>
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 bg-[#7D8F69] hover:bg-[#687a55] text-white font-medium text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
                id="quiz-backtochat-btn"
              >
                返回 AI 對話
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
