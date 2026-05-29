import { Link } from 'react-router-dom'
import { TbBolt, TbChartBar, TbBrain, TbArrowRight } from 'react-icons/tb'
import Layout from '../components/Layout'

function Home() {
  const features = [
    {
      icon: <TbBrain size={24} />,
      title: 'Topic-wise Quizzes',
      description: 'Drill down from Exam → Subject → Chapter and practice exactly what you need.',
    },
    {
      icon: <TbBolt size={24} />,
      title: 'Real-time Feedback',
      description: 'Every answer is evaluated instantly. Know what you got right before moving on.',
    },
    {
      icon: <TbChartBar size={24} />,
      title: 'Deep Analytics',
      description: 'Track DAU, response times, completion rates, drop-off points and more.',
    },
  ]

  return (
    <Layout>
      {/* Hero */}
      <section className="py-16 animate-slide-up">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 text-xs font-mono text-brand border border-brand/20 bg-brand/5 px-3 py-1.5 rounded-full mb-6">
            <TbBolt size={12} />
            Best quiz experience
          </span>

          <h1 className="text-5xl md:text-6xl font-syne font-bold text-white leading-tight mb-6">
            Test what you know.{' '}
            <span className="text-brand">Track how you grow.</span>
          </h1>

          <p className="text-lg text-gray-400 font-dm leading-relaxed mb-10 max-w-xl">
            SkillBytes is a focused quiz platform built for serious exam prep.
            No distractions, just questions — one at a time.
          </p>

          <div className="flex items-center gap-4">
            <Link to="/exams">
              <button className="btn-primary flex items-center gap-2">
                Start a Quiz <TbArrowRight size={16} />
              </button>
            </Link>
            <Link to="/analytics">
              <button className="btn-ghost flex items-center gap-2">
                View Analytics
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        {features.map((f, i) => (
          <div
            key={i}
            className="card animate-slide-up"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center mb-4">
              {f.icon}
            </div>
            <h3 className="font-syne font-semibold text-white mb-2">{f.title}</h3>
            <p className="text-sm text-gray-500 font-dm leading-relaxed">{f.description}</p>
          </div>
        ))}
      </section>

      {/* Quick stats strip */}
      <section className="mt-12 border border-white/5 rounded-2xl p-6 bg-dark-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Exams covered', value: '3+' },
            { label: 'Total questions', value: '35+' },
            { label: 'Analytics metrics', value: '8' },
            { label: 'Avg response time', value: '~25s' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-syne font-bold text-brand">{stat.value}</div>
              <div className="text-xs text-gray-500 font-dm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  )
}

export default Home
