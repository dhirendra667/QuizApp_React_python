import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'

import axiosInstance from '../../config/axiosInstance'

// hardcoded user for "no-auth" requirement — stored in localStorage
const GUEST_USER_ID_KEY = 'quiz_user_id'

export const getOrCreateGuestUser = () => {
  return localStorage.getItem(GUEST_USER_ID_KEY)
}

export const setGuestUserId = (id) => {
  localStorage.setItem(GUEST_USER_ID_KEY, id)
}

const initialState = {
  sessionId: null,
  currentQuestionIndex: 0,
  answers: {},          // { questionId: selectedOptionId }
  results: {},          // { questionId: { is_correct, correct_option_id } }
  shownAt: {},          // { questionId: ISO string }
  finalResult: null,
  loading: false,
  submitting: false,
}

export const startQuizSession = createAsyncThunk('/quiz/start', async (payload) => {
  try {
    const response = await axiosInstance.post('/quiz/start', payload)
    return response.data
  } catch (error) {
    toast.error(error?.response?.data?.detail || 'Failed to start quiz')
  }
})

export const recordQuestionShown = createAsyncThunk('/quiz/questionShown', async ({ sessionId, questionId }) => {
  try {
    await axiosInstance.post('/quiz/question-shown', { session_id: sessionId, question_id: questionId })
    return { questionId, shownAt: new Date().toISOString() }
  } catch (error) {
    console.error('Failed to record question shown:', error)
  }
})

export const submitAnswer = createAsyncThunk('/quiz/submitAnswer', async (payload) => {
  try {
    const response = await axiosInstance.post('/quiz/submit-answer', payload)
    return { ...response.data, questionId: payload.question_id }
  } catch (error) {
    toast.error(error?.response?.data?.detail || 'Failed to submit answer')
  }
})

export const completeQuiz = createAsyncThunk('/quiz/complete', async (sessionId) => {
  try {
    const response = await axiosInstance.post(`/quiz/complete/${sessionId}`)
    return response.data
  } catch (error) {
    toast.error(error?.response?.data?.detail || 'Failed to complete quiz')
  }
})

const quizSlice = createSlice({
  name: 'quiz',
  initialState,
  reducers: {
    goToNextQuestion(state) {
      state.currentQuestionIndex += 1
    },
    resetQuiz() {
      return { ...initialState }
    },
    setShownAt(state, action) {
      const { questionId, shownAt } = action.payload
      state.shownAt[questionId] = shownAt
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startQuizSession.pending, (state) => { state.loading = true })
      .addCase(startQuizSession.fulfilled, (state, action) => {
        state.loading = false
        state.sessionId = action?.payload?.session_id
      })
      .addCase(startQuizSession.rejected, (state) => { state.loading = false })

      .addCase(recordQuestionShown.fulfilled, (state, action) => {
        if (action.payload) {
          state.shownAt[action.payload.questionId] = action.payload.shownAt
        }
      })

      .addCase(submitAnswer.pending, (state) => { state.submitting = true })
      .addCase(submitAnswer.fulfilled, (state, action) => {
        state.submitting = false
        if (action.payload) {
          const { questionId, is_correct, correct_option_id } = action.payload
          state.results[questionId] = { is_correct, correct_option_id }
        }
      })
      .addCase(submitAnswer.rejected, (state) => { state.submitting = false })

      .addCase(completeQuiz.fulfilled, (state, action) => {
        state.finalResult = action.payload
      })
  },
})

export const { goToNextQuestion, resetQuiz, setShownAt } = quizSlice.actions
export default quizSlice.reducer
