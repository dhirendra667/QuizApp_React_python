import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'

import axiosInstance from '../../config/axiosInstance'

const initialState = {
  dashboard: null,
  dropOff: null,
  loading: false,
}

export const fetchDashboard = createAsyncThunk('/analytics/dashboard', async () => {
  try {
    const response = await axiosInstance.get('/analytics/dashboard')
    return response.data
  } catch (error) {
    toast.error('Failed to load analytics')
  }
})

export const fetchDropOff = createAsyncThunk('/analytics/dropOff', async () => {
  try {
    const response = await axiosInstance.get('/analytics/drop-off')
    return response.data
  } catch (error) {
    console.error('Drop-off fetch failed', error)
  }
})

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => { state.loading = true })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false
        state.dashboard = action.payload
      })
      .addCase(fetchDashboard.rejected, (state) => { state.loading = false })

      .addCase(fetchDropOff.fulfilled, (state, action) => {
        state.dropOff = action.payload
      })
  },
})

export default analyticsSlice.reducer
