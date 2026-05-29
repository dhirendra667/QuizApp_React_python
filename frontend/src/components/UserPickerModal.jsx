import { useEffect, useState } from 'react'
import { TbUser } from 'react-icons/tb'
import axiosInstance from '../config/axiosInstance'
import { getOrCreateGuestUser, setGuestUserId } from '../redux/slices/quizSlice'

function UserPickerModal({ onPicked }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axiosInstance.get('/quiz/users')
      .then((res) => setUsers(res.data.users || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function pick(user) {
    setGuestUserId(user.id)
    onPicked(user)
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-6">
      <div className="bg-dark-800 border border-white/10 rounded-2xl p-8 w-full max-w-md animate-slide-up">
        <div className="mb-6">
          <h2 className="text-2xl font-syne font-bold text-white mb-2">Who are you?</h2>
          <p className="text-sm text-gray-500 font-dm">
            No account needed — just pick a name to track your quiz sessions.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-brand/30 border-t-brand rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {users.map((user) => (
              <button
                key={user.id}
                onClick={() => pick(user)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/8 bg-dark-700 hover:border-brand/40 hover:bg-dark-600 transition-all duration-200 text-left"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-syne font-bold shrink-0"
                  style={{ backgroundColor: user.avatar_color + '22', color: user.avatar_color }}
                >
                  {user.display_name.charAt(0)}
                </div>
                <span className="text-sm font-dm text-white leading-tight">{user.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default UserPickerModal
