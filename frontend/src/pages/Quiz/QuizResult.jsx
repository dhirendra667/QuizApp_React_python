import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { TbTrophy, TbRefresh, TbChartBar, TbCheck, TbX } from 'react-icons/tb'
import { useEffect } from 'react'

function QuizResult() {
  const navigate = useNavigate()
  const { finalResult } = useSelector((s) => s.quiz)
  const { questions, results, selectedExam, selectedChapter } = useSelector((s) => s.exam)

  useEffect(() => {
    if (!finalResult) navigate('/exams')
  }, [finalResult, navigate])

  if (!finalResult) return null

  const { score_percent, correct_count, total_questions, answered_count } = finalResult
  const skipped = total_questions - answered_count

  function getGrade() {
    if (score_percent >= 80) return { label: 'Excellent!', color: 'text-green-400' }
    if (score_percent >= 60) return { label: 'Good job', color: 'text-brand' }
    if (score_percent >= 40) return { label: 'Keep practicing', color: 'text-yellow-400' }
    return { label: 'Needs work', color: 'text-red-400' }
  }

  const grade = getGrade()

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-lg animate-slide-up">
        {/* Score circle area */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-4 border-brand/30 bg-brand/5 mb-4">
            <TbTrophy size={40} className="text-brand" />
          </div>
          <h1 className={`text-5xl font-syne font-bold mb-2 ${grade.color}`}>
            {score_percent}%
          </h1>
          <p className="text-xl font-syne text-white">{grade.label}</p>
          {selectedExam && selectedChapter && (
            <p className="text-sm text-gray-500 font-dm mt-2">
              {selectedExam.name} › {selectedChapter.name}
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="card mb-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-green-400 mb-1">
                <TbCheck size={16} />
                <span className="text-2xl font-syne font-bold">{correct_count}</span>
              </div>
              <p className="text-xs text-gray-500 font-dm">Correct</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-red-400 mb-1">
                <TbX size={16} />
                <span className="text-2xl font-syne font-bold">{answered_count - correct_count}</span>
              </div>
              <p className="text-xs text-gray-500 font-dm">Wrong</p>
            </div>
            <div>
              <div className="text-2xl font-syne font-bold text-gray-500 mb-1">{skipped}</div>
              <p className="text-xs text-gray-500 font-dm">Skipped</p>
            </div>
          </div>
        </div>

        {/* Per-question breakdown */}
        <div className="card mb-8">
          <h3 className="text-sm font-syne font-semibold text-white mb-4">Question Breakdown</h3>
          <div className="space-y-2">
            {questions.map((q, i) => {
              const r = results[q.id]
              return (
                <div key={q.id} className="flex items-start gap-3 text-sm font-dm">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${r?.is_correct ? 'bg-green-500/20 text-green-400' : r ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-gray-600'}`}>
                    {r?.is_correct ? <TbCheck size={12} /> : r ? <TbX size={12} /> : '–'}
                  </span>
                  <span className="text-gray-400 leading-snug line-clamp-1">{q.question_text}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link to="/exams" className="flex-1">
            <button className="btn-primary w-full flex items-center justify-center gap-2">
              <TbRefresh size={16} /> Try Another
            </button>
          </Link>
          <Link to="/analytics">
            <button className="btn-ghost flex items-center gap-2">
              <TbChartBar size={16} /> Analytics
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default QuizResult
