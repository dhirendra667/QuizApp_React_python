import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Bar, Line, Doughnut } from 'react-chartjs-2'

import Layout from '../../components/Layout'
import Loader from '../../components/Loader'
import { fetchDashboard, fetchDropOff } from '../../redux/slices/analyticsSlice'

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend, Filler
)

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1a1a1a',
      borderColor: 'rgba(255,255,255,0.08)',
      borderWidth: 1,
      titleColor: '#e5e5e5',
      bodyColor: '#9ca3af',
      titleFont: { family: 'Syne', size: 13 },
      bodyFont: { family: 'DM Sans', size: 12 },
    }
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: { color: '#6b7280', font: { family: 'DM Mono', size: 11 } },
      border: { color: 'rgba(255,255,255,0.06)' }
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: { color: '#6b7280', font: { family: 'DM Mono', size: 11 } },
      border: { color: 'rgba(255,255,255,0.06)' }
    }
  }
}

function StatCard({ label, value, sub }) {
  return (
    <div className="card">
      <p className="text-xs font-mono text-gray-500 mb-2 uppercase tracking-wider">{label}</p>
      <p className="text-3xl font-syne font-bold text-white">{value ?? '—'}</p>
      {sub && <p className="text-xs text-gray-600 font-dm mt-1">{sub}</p>}
    </div>
  )
}

function Analytics() {
  const dispatch = useDispatch()
  const { dashboard, dropOff, loading } = useSelector((s) => s.analytics)

  useEffect(() => {
    dispatch(fetchDashboard())
    dispatch(fetchDropOff())
  }, [dispatch])

  if (loading) return <Layout><Loader text="Crunching numbers..." /></Layout>
  if (!dashboard) return <Layout><p className="text-gray-500 font-dm">No analytics data yet. Take a quiz first!</p></Layout>

  // Peak hours chart data
  const hoursData = Array.from({ length: 24 }, (_, h) => {
    const found = (dashboard.peak_hours || []).find((p) => p.hour === h)
    return found ? found.sessions : 0
  })

  const peakHoursChart = {
    labels: Array.from({ length: 24 }, (_, h) => `${h}:00`),
    datasets: [{
      data: hoursData,
      backgroundColor: hoursData.map((v, i) => v === Math.max(...hoursData) ? 'rgba(163,230,53,0.7)' : 'rgba(163,230,53,0.15)'),
      borderRadius: 4,
      borderSkipped: false,
    }]
  }

  // Completion chart
  const completionChart = {
    labels: ['Completed', 'Dropped'],
    datasets: [{
      data: [
        dashboard.completion_rate_percent,
        100 - dashboard.completion_rate_percent,
      ],
      backgroundColor: ['rgba(163,230,53,0.7)', 'rgba(255,255,255,0.06)'],
      borderColor: ['#a3e635', 'rgba(255,255,255,0.1)'],
      borderWidth: 1,
    }]
  }

  // Drop-off chart
  const dropOffLabels = (dropOff?.drop_off_points || []).map((d) => `Q${d.question_number}`)
  const dropOffData = (dropOff?.drop_off_points || []).map((d) => d.sessions_dropped)
  const dropOffChart = {
    labels: dropOffLabels.length ? dropOffLabels : ['No data'],
    datasets: [{
      label: 'Sessions dropped',
      data: dropOffData.length ? dropOffData : [0],
      borderColor: '#f87171',
      backgroundColor: 'rgba(248,113,113,0.08)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#f87171',
      pointRadius: 4,
    }]
  }

  // Q served vs answered
  const qCompareChart = {
    labels: ['Served', 'Answered'],
    datasets: [{
      data: [dashboard.questions_served, dashboard.questions_answered],
      backgroundColor: ['rgba(163,230,53,0.6)', 'rgba(99,102,241,0.6)'],
      borderRadius: 6,
      borderSkipped: false,
    }]
  }

  return (
    <Layout>
      <div className="animate-slide-up">
        <div className="mb-8">
          <h1 className="text-3xl font-syne font-bold text-white">Analytics Dashboard</h1>
          <p className="text-gray-500 font-dm mt-2">Platform-wide quiz insights</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Daily Active Users" value={dashboard.daily_active_users} />
          <StatCard label="Weekly Active Users" value={dashboard.weekly_active_users} />
          <StatCard label="Total Sessions" value={dashboard.total_sessions} />
          <StatCard
            label="Completion Rate"
            value={`${dashboard.completion_rate_percent}%`}
            sub={`${dashboard.total_sessions} total sessions`}
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Questions Served" value={dashboard.questions_served} />
          <StatCard label="Questions Answered" value={dashboard.questions_answered} />
          <StatCard
            label="Avg Response Time"
            value={`${dashboard.avg_response_time_sec}s`}
            sub="per question"
          />
          <StatCard
            label="Answer Rate"
            value={
              dashboard.questions_served > 0
                ? `${Math.round((dashboard.questions_answered / dashboard.questions_served) * 100)}%`
                : '—'
            }
            sub="answered / served"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Peak hours */}
          <div className="card">
            <h3 className="font-syne font-semibold text-white mb-1">Peak Activity Hours</h3>
            <p className="text-xs text-gray-500 font-dm mb-4">Sessions started per hour (last 7 days)</p>
            <div className="h-48">
              <Bar data={peakHoursChart} options={chartDefaults} />
            </div>
          </div>

          {/* Completion doughnut */}
          <div className="card flex flex-col items-center">
            <h3 className="font-syne font-semibold text-white mb-1 self-start">Quiz Completion Rate</h3>
            <p className="text-xs text-gray-500 font-dm mb-4 self-start">Completed vs dropped sessions</p>
            <div className="h-48 w-48">
              <Doughnut
                data={completionChart}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: true,
                      position: 'bottom',
                      labels: { color: '#9ca3af', font: { family: 'DM Sans', size: 12 }, padding: 16 }
                    },
                    tooltip: chartDefaults.plugins.tooltip
                  },
                  cutout: '72%',
                }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Drop-off */}
          <div className="card">
            <h3 className="font-syne font-semibold text-white mb-1">Drop-off Analysis</h3>
            <p className="text-xs text-gray-500 font-dm mb-4">At which question do users quit?</p>
            <div className="h-48">
              <Line data={dropOffChart} options={chartDefaults} />
            </div>
          </div>

          {/* Q served vs answered */}
          <div className="card">
            <h3 className="font-syne font-semibold text-white mb-1">Questions: Served vs Answered</h3>
            <p className="text-xs text-gray-500 font-dm mb-4">Overall platform totals</p>
            <div className="h-48">
              <Bar
                data={qCompareChart}
                options={{
                  ...chartDefaults,
                  scales: {
                    ...chartDefaults.scales,
                    x: { ...chartDefaults.scales.x, grid: { display: false } }
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Analytics
