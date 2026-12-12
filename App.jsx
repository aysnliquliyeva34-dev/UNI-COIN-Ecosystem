
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Challenges from './pages/Challenges'
import Achievements from './pages/Achievements'
import Rewards from './pages/Rewards'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import Admin from './pages/Admin'
import ProtectedRoute from './ProtectedRoute'

import './App.css'

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <Link to="/" className="logo">
          <span>🎓</span> UNI COIN
        </Link>

        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#rewards">Rewards</a>
        </div>

        <div className="nav-actions">
          <span className="language">AZ / EN</span>
          <Link to="/login" className="login">Login</Link>
          <Link to="/register" className="nav-register">Join Now ↗</Link>
        </div>
      </nav>

      <main className="hero" id="about">
        <div className="hero-content">
          <span className="tag">✦ STUDENT ACHIEVEMENT ECOSYSTEM</span>

          <h1>
            Your Achievements.
            <span>Your Rewards.</span>
          </h1>

          <p>
            Transform your academic success, cybersecurity skills
            and innovative ideas into digital recognition and rewards.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="primary">
              Get Started <span>→</span>
            </Link>

            <a href="#features" className="secondary">
              Explore Ecosystem
            </a>
          </div>

          <div className="stats">
            <div>
              <h2>1M</h2>
              <span>Total UNIC Supply</span>
            </div>

            <div>
              <h2>3</h2>
              <span>Reward Categories</span>
            </div>

            <div>
              <h2>∞</h2>
              <span>Opportunities</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="glow-circle"></div>

          <div className="hero-card">
            <div className="coin">🎓</div>
            <span className="token-label">STUDENT REWARD TOKEN</span>
            <h2>UNI COIN</h2>
            <span className="token-symbol">UNIC TOKEN</span>

            <div className="card-line"></div>

            <p>Learn. Achieve. Earn.</p>

            <strong>1,000,000 UNIC</strong>

            <small>
              <span className="network-dot"></span>
              Ethereum · Sepolia Testnet
            </small>
          </div>

          <div className="floating-label">
            <span>🏆</span>
            <div>
              <strong>Achievement unlocked</strong>
              <small>Recognition through rewards</small>
            </div>
          </div>
        </div>
      </main>

      <section className="features" id="features">
        <div className="section-tag">WHY UNI COIN?</div>

        <h2>One Ecosystem. Endless Possibilities.</h2>

        <p className="features-intro">
          Every achievement deserves recognition.
          Turn your progress into digital rewards.
        </p>

        <div className="feature-grid">
          <div className="feature">
            <span>🏆</span>
            <h3>Academic Excellence</h3>
            <p>
              Get recognized and rewarded for outstanding
              academic performance and educational progress.
            </p>
          </div>

          <div className="feature">
            <span>🔐</span>
            <h3>Cybersecurity & Coding</h3>
            <p>
              Demonstrate your technical skills through
              CTF competitions, coding tasks and challenges.
            </p>
          </div>

          <div className="feature">
            <span>💡</span>
            <h3>Innovation</h3>
            <p>
              Showcase your creative projects, develop ideas
              and participate in innovation competitions.
            </p>
          </div>
        </div>
      </section>

      <section className="rewards-section" id="rewards">
        <div>
          <div className="section-tag">THE REWARD SYSTEM</div>
          <h2>Your effort has value.</h2>
          <p>
            UNI COIN connects student achievements with a
            transparent digital reward concept.
          </p>
        </div>

        <div className="reward-highlight">
          <span>UNIC</span>
          <h2>1,000,000</h2>
          <p>Total token supply · Sepolia Testnet</p>
          <Link to="/register">Become a member →</Link>
        </div>
      </section>

      <footer className="home-footer">
        <div className="logo">🎓 UNI COIN</div>
        <p>Learn. Achieve. Earn.</p>
        <small>Demo ecosystem · Ethereum Sepolia Testnet</small>
      </footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />

        <Route
          path="/challenges"
          element={<ProtectedRoute><Challenges /></ProtectedRoute>}
        />

        <Route
          path="/achievements"
          element={<ProtectedRoute><Achievements /></ProtectedRoute>}
        />

        <Route
          path="/rewards"
          element={<ProtectedRoute><Rewards /></ProtectedRoute>}
        />

        <Route
          path="/leaderboard"
          element={<ProtectedRoute><Leaderboard /></ProtectedRoute>}
        />

        <Route
          path="/profile"
          element={<ProtectedRoute><Profile /></ProtectedRoute>}
        />

        <Route
          path="/notifications"
          element={<ProtectedRoute><Notifications /></ProtectedRoute>}
        />

        <Route
          path="/admin"
          element={<ProtectedRoute><Admin /></ProtectedRoute>}
        />

        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
