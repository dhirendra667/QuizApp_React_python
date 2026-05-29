import { useState, useEffect } from 'react'
import axiosInstance from '../config/axiosInstance'
import { getOrCreateGuestUser, setGuestUserId } from '../redux/slices/quizSlice'

// simple hook to get/select user
export function useCurrentUser() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedId = getOrCreateGuestUser()

    axiosInstance.get('/quiz/users').then((res) => {
      setUsers(res.data.users || [])
      if (savedId) {
        const found = (res.data.users || []).find((u) => u.id === savedId)
        if (found) setSelectedUser(found)
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  function pickUser(user) {
    setGuestUserId(user.id)
    setSelectedUser(user)
  }

  return { users, selectedUser, pickUser, loading }
}
