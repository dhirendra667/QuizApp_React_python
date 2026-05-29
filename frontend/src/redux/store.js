import { configureStore } from '@reduxjs/toolkit'

import examReducer from './slices/examSlice'
import quizReducer from './slices/quizSlice'
import analyticsReducer from './slices/analyticsSlice'

const store = configureStore({
  reducer: {
    exam: examReducer,
    quiz: quizReducer,
    analytics: analyticsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
  devTools: true,
})

export default store
