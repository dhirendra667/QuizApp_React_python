import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { TbArrowRight, TbBook } from 'react-icons/tb'

import Layout from '../../components/Layout'
import Loader from '../../components/Loader'
import { fetchExams, setSelectedExam, clearSelections } from '../../redux/slices/examSlice'

function ExamSelect() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { exams, loading } = useSelector((state) => state.exam)

  useEffect(() => {
    dispatch(clearSelections())
    dispatch(fetchExams())
  }, [dispatch])

  function handleExamClick(exam) {
    dispatch(setSelectedExam(exam))
    navigate(`/exams/${exam.id}/subjects`)
  }

  return (
    <Layout>
      <div className="animate-slide-up">
        <div className="mb-8">
          <p className="text-xs font-mono text-brand mb-2">Step 1 of 3</p>
          <h1 className="text-3xl font-syne font-bold text-white">Choose an Exam</h1>
          <p className="text-gray-500 font-dm mt-2">Select the exam you want to prepare for</p>
        </div>

        {loading ? (
          <Loader text="Fetching exams..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.map((exam, i) => (
              <button
                key={exam.id}
                onClick={() => handleExamClick(exam)}
                className="card-hover text-left group animate-slide-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                      <TbBook size={20} />
                    </div>
                    <div>
                      <h3 className="font-syne font-semibold text-white text-lg">{exam.name}</h3>
                      <p className="text-xs text-gray-500 font-mono">{exam.total_questions} questions</p>
                    </div>
                  </div>
                  <TbArrowRight
                    size={18}
                    className="text-gray-600 group-hover:text-brand transition-colors duration-200 mt-1"
                  />
                </div>
                {exam.description && (
                  <p className="text-sm text-gray-500 font-dm">{exam.description}</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default ExamSelect
