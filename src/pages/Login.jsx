
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const location = useLocation()

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')

    const users = JSON.parse(
      localStorage.getItem('unic-demo-users') || '[]'
    )

    const user = users.find(
      item =>
        item.email.toLowerCase() === email.toLowerCase() &&
        item.password === password
    )

    if (!user) {
      setError('Incorrect email or password.')
      return
    }

    localStorage.setItem('unic-current-user', JSON.stringify(user))

    navigate('/dashboard')
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <h1>🎓 UNI COIN</h1>
        <p>Welcome back to your achievement ecosystem.</p>

        {location.state?.registered && (
          <p className="login-success">
            Account created successfully! Please log in.
          </p>
        )}

        <form onSubmit={handleLogin}>
          <label>University Email</label>
          <input
            type="email"
            placeholder="student@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit">Login</button>
        </form>

        <div className="login-divider">OR</div>

        <button className="metamask-btn" type="button">
          🦊 Connect MetaMask
        </button>

        <p className="register-link">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
