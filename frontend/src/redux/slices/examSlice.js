import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'

import axiosInstance from '../../config/axiosInstance'

const initialState = {
  exams: [],
  subjects: [],
  chapters: [],
  questions: [],
  selectedExam: null,
  selectedSubject: null,
  selectedChapter: null,
  loading: false,
}

export const fetchExams = createAsyncThunk('/exam/fetchAll', async () => {
  try {
    const response = axiosInstance.get('/exams/')
    toast.promise(response, {
      loading: 'Loading exams...',
      success: 'Exams loaded',
      error: 'Failed to load exams',
    })
    return (await response).data
  } catch (error) {
    toast.error(error?.response?.data?.detail || 'Something went wrong')
  }
})

export const fetchSubjects = createAsyncThunk('/exam/fetchSubjects', async (examId) => {
  try {
    const response = await axiosInstance.get(`/exams/${examId}/subjects`)
    return response.data
  } catch (error) {
    toast.error(error?.response?.data?.detail || 'Failed to load subjects')
  }
})

export const fetchChapters = createAsyncThunk('/exam/fetchChapters', async ({ examId, subjectId }) => {
  try {
    const response = await axiosInstance.get(`/exams/${examId}/subjects/${subjectId}/chapters`)
    return response.data
  } catch (error) {
    toast.error(error?.response?.data?.detail || 'Failed to load chapters')
  }
})

export const fetchQuestions = createAsyncThunk('/exam/fetchQuestions', async ({ examId, subjectId, chapterId }) => {
  try {
    const response = await axiosInstance.get(
      `/exams/${examId}/subjects/${subjectId}/chapters/${chapterId}/questions`
    )
    return response.data
  } catch (error) {
    toast.error(error?.response?.data?.detail || 'Failed to load questions')
  }
})

const examSlice = createSlice({
  name: 'exam',
  initialState,
  reducers: {
    setSelectedExam(state, action) {
      state.selectedExam = action.payload
    },
    setSelectedSubject(state, action) {
      state.selectedSubject = action.payload
    },
    setSelectedChapter(state, action) {
      state.selectedChapter = action.payload
    },
    clearSelections(state) {
      state.selectedExam = null
      state.selectedSubject = null
      state.selectedChapter = null
      state.questions = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExams.pending, (state) => { state.loading = true })
      .addCase(fetchExams.fulfilled, (state, action) => {
        state.loading = false
        state.exams = action?.payload?.exams || []
      })
      .addCase(fetchExams.rejected, (state) => { state.loading = false })

      .addCase(fetchSubjects.pending, (state) => { state.loading = true })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false
        state.subjects = action?.payload?.subjects || []
      })
      .addCase(fetchSubjects.rejected, (state) => { state.loading = false })

      .addCase(fetchChapters.pending, (state) => { state.loading = true })
      .addCase(fetchChapters.fulfilled, (state, action) => {
        state.loading = false
        state.chapters = action?.payload?.chapters || []
      })
      .addCase(fetchChapters.rejected, (state) => { state.loading = false })

      .addCase(fetchQuestions.pending, (state) => { state.loading = true })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.loading = false
        state.questions = action?.payload?.questions || []
      })
      .addCase(fetchQuestions.rejected, (state) => { state.loading = false })
  },
})

export const { setSelectedExam, setSelectedSubject, setSelectedChapter, clearSelections } = examSlice.actions
export default examSlice.reducer
