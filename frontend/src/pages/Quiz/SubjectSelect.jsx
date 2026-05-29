import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { TbArrowLeft, TbArrowRight, TbAtom } from 'react-icons/tb'

import Layout from '../../components/Layout'
import Loader from '../../components/Loader'
import { fetchSubjects, setSelectedSubject } from '../../redux/slices/examSlice'

function SubjectSelect() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { examId } = useParams()
  const { subjects, loading, selectedExam } = useSelector((state) => state.exam)

  useEffect(() => {
    dispatch(fetchSubjects(examId))
  }, [dispatch, examId])

  function handleSubjectClick(subject) {
    dispatch(setSelectedSubject(subject))
    navigate(`/exams/${examId}/subjects/${subject.id}/chapters`)
  }

  return (
    <Layout>
      <div className="animate-slide-up">
        <div className="mb-8">
          <Link
            to="/exams"
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand transition-colors mb-4"
          >
            <TbArrowLeft size={14} /> Back to exams
          </Link>
          <p className="text-xs font-mono text-brand mb-2">Step 2 of 3</p>
          <h1 className="text-3xl font-syne font-bold text-white">Pick a Subject</h1>
          {selectedExam && (
            <p className="text-gray-500 font-dm mt-2">
              Exam: <span className="text-white">{selectedExam.name}</span>
            </p>
          )}
        </div>

        {loading ? (
          <Loader text="Loading subjects..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subjects.map((subject, i) => (
              <button
                key={subject.id}
                onClick={() => handleSubjectClick(subject)}
                className="card-hover text-left group animate-slide-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                      <TbAtom size={20} />
                    </div>
                    <h3 className="font-syne font-semibold text-white text-lg">{subject.name}</h3>
                  </div>
                  <TbArrowRight
                    size={18}
                    className="text-gray-600 group-hover:text-brand transition-colors duration-200 mt-1"
                  />
                </div>
                {subject.description && (
                  <p className="text-sm text-gray-500 font-dm">{subject.description}</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default SubjectSelect
