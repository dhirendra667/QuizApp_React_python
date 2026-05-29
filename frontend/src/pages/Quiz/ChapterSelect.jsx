import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { TbArrowLeft, TbArrowRight, TbListDetails } from 'react-icons/tb'
import toast from 'react-hot-toast'

import Layout from '../../components/Layout'
import Loader from '../../components/Loader'
import { fetchChapters, setSelectedChapter, fetchQuestions } from '../../redux/slices/examSlice'
import { startQuizSession, resetQuiz } from '../../redux/slices/quizSlice'
import { getOrCreateGuestUser } from '../../redux/slices/quizSlice'

function ChapterSelect() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { examId, subjectId } = useParams()
  const { chapters, loading, selectedExam, selectedSubject } = useSelector((state) => state.exam)
  const { loading: quizLoading } = useSelector((state) => state.quiz)

  useEffect(() => {
    dispatch(fetchChapters({ examId, subjectId }))
  }, [dispatch, examId, subjectId])

  async function handleStart(chapter) {
    const userId = getOrCreateGuestUser()
    if (!userId) {
      toast.error('No user selected. Please refresh and pick a user.')
      return
    }

    dispatch(setSelectedChapter(chapter))
    dispatch(resetQuiz())

    // fetch questions first
    const questionsAction = await dispatch(fetchQuestions({
      examId,
      subjectId,
      chapterId: chapter.id
    }))

    if (!questionsAction.payload?.questions?.length) {
      toast.error('No questions available for this chapter yet.')
      return
    }

    // start session
    const sessionAction = await dispatch(startQuizSession({
      user_id: userId,
      exam_id: examId,
      subject_id: subjectId,
      chapter_id: chapter.id,
    }))

    if (sessionAction.payload?.session_id) {
      navigate('/quiz')
    }
  }

  return (
    <Layout>
      <div className="animate-slide-up">
        <div className="mb-8">
          <Link
            to={`/exams/${examId}/subjects`}
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand transition-colors mb-4"
          >
            <TbArrowLeft size={14} /> Back to subjects
          </Link>
          <p className="text-xs font-mono text-brand mb-2">Step 3 of 3</p>
          <h1 className="text-3xl font-syne font-bold text-white">Select a Chapter</h1>
          {selectedSubject && (
            <p className="text-gray-500 font-dm mt-2">
              Subject: <span className="text-white">{selectedSubject.name}</span>
            </p>
          )}
        </div>

        {loading ? (
          <Loader text="Loading chapters..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chapters.map((chapter, i) => (
              <button
                key={chapter.id}
                onClick={() => handleStart(chapter)}
                disabled={quizLoading}
                className="card-hover text-left group animate-slide-up disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                      <TbListDetails size={20} />
                    </div>
                    <div>
                      <h3 className="font-syne font-semibold text-white text-lg">{chapter.name}</h3>
                      <p className="text-xs text-gray-500 font-mono">{chapter.question_count} questions</p>
                    </div>
                  </div>
                  <TbArrowRight
                    size={18}
                    className="text-gray-600 group-hover:text-brand transition-colors duration-200 mt-1"
                  />
                </div>
                {chapter.description && (
                  <p className="text-sm text-gray-500 font-dm">{chapter.description}</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default ChapterSelect
