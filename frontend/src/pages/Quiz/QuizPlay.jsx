import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { TbCheck, TbX, TbArrowRight, TbLoader } from 'react-icons/tb'
import toast from 'react-hot-toast'

import {
  recordQuestionShown,
  submitAnswer,
  goToNextQuestion,
  completeQuiz,
  setShownAt,
} from '../../redux/slices/quizSlice'

function QuizPlay() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { sessionId, currentQuestionIndex, results, shownAt, submitting, finalResult } = useSelector((s) => s.quiz)
  const { questions, selectedExam, selectedSubject, selectedChapter } = useSelector((s) => s.exam)

  const [selectedOption, setSelectedOption] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const question = questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex === questions.length - 1
  const result = question ? results[question.id] : null

  // redirect if no session
  useEffect(() => {
    if (!sessionId || !questions.length) {
      navigate('/exams')
    }
  }, [sessionId, questions.length, navigate])

  // track shown_at for each question
  useEffect(() => {
    if (!question || !sessionId) return

    const shownAtTime = new Date().toISOString()
    dispatch(setShownAt({ questionId: question.id, shownAt: shownAtTime }))
    dispatch(recordQuestionShown({ sessionId, questionId: question.id }))

    setSelectedOption(null)
    setSubmitted(false)
  }, [currentQuestionIndex, question?.id, sessionId, dispatch])

  // redirect after final result is set
  useEffect(() => {
    if (finalResult) {
      navigate('/quiz/result')
    }
  }, [finalResult, navigate])

  async function handleSubmit() {
    if (!selectedOption || !question) return

    const answeredAt = new Date().toISOString()
    const shownAtTime = shownAt[question.id] || answeredAt

    await dispatch(submitAnswer({
      session_id: sessionId,
      question_id: question.id,
      selected_option_id: selectedOption,
      shown_at: shownAtTime,
      answered_at: answeredAt,
    }))

    setSubmitted(true)
  }

  async function handleNext() {
    if (isLastQuestion) {
      await dispatch(completeQuiz(sessionId))
    } else {
      dispatch(goToNextQuestion())
    }
  }

  if (!question) return null

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col">
      {/* Header */}
      <div className="border-b border-white/5 bg-dark-900/80 backdrop-blur-md px-6 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs font-mono text-gray-500">
                {selectedExam?.name} › {selectedSubject?.name} › {selectedChapter?.name}
              </p>
            </div>
            <span className="text-sm font-mono text-brand">
              {currentQuestionIndex + 1}/{questions.length}
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question area */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-2xl animate-slide-up" key={currentQuestionIndex}>
          {/* Difficulty badge */}
          <span className={`badge-${question.difficulty} mb-6 inline-block`}>
            {question.difficulty}
          </span>

          {/* Question bubble - WhatsApp style */}
          <div className="bg-dark-700 border border-white/8 rounded-2xl rounded-tl-sm p-6 mb-6">
            <p className="text-white font-dm text-lg leading-relaxed">{question.question_text}</p>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {question.options.map((option) => {
              let optionStyle = 'border-white/8 bg-dark-800 text-gray-300 hover:border-brand/40 hover:bg-dark-700'

              if (submitted && result) {
                if (option.option_id === result.correct_option_id) {
                  optionStyle = 'border-green-500/50 bg-green-500/10 text-green-300'
                } else if (option.option_id === selectedOption && !result.is_correct) {
                  optionStyle = 'border-red-500/50 bg-red-500/10 text-red-300'
                } else {
                  optionStyle = 'border-white/5 bg-dark-800 text-gray-600 opacity-60'
                }
              } else if (selectedOption === option.option_id) {
                optionStyle = 'border-brand/60 bg-brand/10 text-white'
              }

              return (
                <button
                  key={option.option_id}
                  onClick={() => !submitted && setSelectedOption(option.option_id)}
                  disabled={submitted}
                  className={`w-full text-left flex items-center gap-4 px-5 py-4 rounded-xl border transition-all duration-200 font-dm ${optionStyle} disabled:cursor-default`}
                >
                  <span className="w-7 h-7 rounded-lg border border-current flex items-center justify-center text-xs font-mono font-bold shrink-0">
                    {option.option_id}
                  </span>
                  <span>{option.text}</span>

                  {submitted && result && option.option_id === result.correct_option_id && (
                    <TbCheck className="ml-auto text-green-400" size={18} />
                  )}
                  {submitted && !result?.is_correct && option.option_id === selectedOption && (
                    <TbX className="ml-auto text-red-400" size={18} />
                  )}
                </button>
              )
            })}
          </div>

          {/* Result feedback */}
          {submitted && result && (
            <div className={`mt-5 p-4 rounded-xl font-dm text-sm animate-fade-in ${result.is_correct ? 'bg-green-500/10 border border-green-500/20 text-green-300' : 'bg-red-500/10 border border-red-500/20 text-red-300'}`}>
              {result.is_correct ? '✓ Correct! Well done.' : '✗ Incorrect. The correct answer is highlighted above.'}
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-6 flex items-center justify-between">
            <div />
            {!submitted ? (
              <button
                onClick={handleSubmit}
                disabled={!selectedOption || submitting}
                className="btn-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? <TbLoader className="animate-spin" size={16} /> : null}
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="btn-primary flex items-center gap-2"
              >
                {isLastQuestion ? 'Finish Quiz' : 'Next Question'}
                <TbArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuizPlay
