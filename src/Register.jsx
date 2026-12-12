
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Register.css'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const navigate = useNavigate()

  const handleRegister = (e) => {
    e.preventDefault()
    setError('')

    const users = JSON.parse(
      localStorage.getItem('unic-demo-users') || '[]'
    )

    const existingUser = users.find(
      user => user.email.toLowerCase() === email.toLowerCase()
    )

    if (existingUser) {
      setError('This email is already registered.')
      return
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password
    }

    users.push(newUser)

    localStorage.setItem('unic-demo-users', JSON.stringify(users))

    navigate('/login', {
      state: { registered: true, email }
    })
  }

  return (
    <div className="register-page">
      <div className="register-box">
        <h1>🎓 UNI COIN</h1>
        <p>Create your student account.</p>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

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
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {error && <p className="register-error">{error}</p>}

          <button type="submit">Create Account</button>
        </form>

        <p className="register-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
