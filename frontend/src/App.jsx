import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'

import Home from './pages/Home'
import ExamSelect from './pages/Quiz/ExamSelect'
import SubjectSelect from './pages/Quiz/SubjectSelect'
import ChapterSelect from './pages/Quiz/ChapterSelect'
import QuizPlay from './pages/Quiz/QuizPlay'
import QuizResult from './pages/Quiz/QuizResult'
import Analytics from './pages/Analytics/Analytics'
import NotFound from './pages/NotFound'
import UserPickerModal from './components/UserPickerModal'
import { getOrCreateGuestUser } from './redux/slices/quizSlice'

function App() {
  const [userPicked, setUserPicked] = useState(!!getOrCreateGuestUser())

  return (
    <>
      {!userPicked && (
        <UserPickerModal onPicked={() => setUserPicked(true)} />
      )}
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/exams' element={<ExamSelect />} />
        <Route path='/exams/:examId/subjects' element={<SubjectSelect />} />
        <Route path='/exams/:examId/subjects/:subjectId/chapters' element={<ChapterSelect />} />
        <Route path='/quiz' element={<QuizPlay />} />
        <Route path='/quiz/result' element={<QuizResult />} />
        <Route path='/analytics' element={<Analytics />} />
        <Route path='*' element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App
