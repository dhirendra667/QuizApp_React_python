import { Link, useLocation } from 'react-router-dom'
import { TbBolt } from 'react-icons/tb'

function Navbar() {
  const location = useLocation()

  const links = [
    { to: '/', label: 'Home' },
    { to: '/exams', label: 'Start Quiz' },
    { to: '/analytics', label: 'Analytics' },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-dark-900/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-syne font-bold text-lg text-white">
          <span className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center">
            <TbBolt className="text-black text-base" />
          </span>
          SkillBytes
        </Link>

        <div className="flex items-center gap-1">
          {links.map((link) => {
            const active = location.pathname === link.to
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-dm transition-all duration-200 ${
                  active
                    ? 'bg-brand/10 text-brand'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
