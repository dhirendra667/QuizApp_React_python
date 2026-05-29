import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="min-h-screen bg-dark-900 flex flex-col items-center justify-center text-center px-6">
      <p className="text-8xl font-syne font-bold text-brand mb-4">404</p>
      <h1 className="text-2xl font-syne font-semibold text-white mb-2">Page not found</h1>
      <p className="text-gray-500 font-dm mb-8">This page doesn't exist or was moved.</p>
      <Link to="/">
        <button className="btn-primary">Go Home</button>
      </Link>
    </div>
  )
}

export default NotFound
