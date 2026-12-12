
import { useState, useEffect } from 'react'
import './Challenges.css'

const challenges = [
  {
    id: 1,
    icon: '🔐',
    title: 'Cybersecurity CTF',
    category: 'Cybersecurity',
    description: 'Solve security challenges and test your penetration testing skills.',
    reward: 50,
    level: 'Intermediate',
  },
  {
    id: 2,
    icon: '💻',
    title: 'Coding Challenge',
    category: 'Programming',
    description: 'Solve programming problems and improve your coding skills.',
    reward: 30,
    level: 'Beginner',
  },
  {
    id: 3,
    icon: '🚀',
    title: 'Innovation Hackathon',
    category: 'Innovation',
    description: 'Build creative solutions and present your innovative ideas.',
    reward: 100,
    level: 'Advanced',
  },
]

function Challenges() {
  const [statuses, setStatuses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('unic-challenge-statuses') || '{}')
    } catch {
      return {}
    }
  })

  useEffect(() => {
    localStorage.setItem('unic-challenge-statuses', JSON.stringify(statuses))
  }, [statuses])

  const startChallenge = id => {
    setStatuses(previous => ({
      ...previous,
      [id]: 'In Progress',
    }))
  }

  const completeChallenge = id => {
    setStatuses(previous => ({
      ...previous,
      [id]: 'Completed',
    }))
  }

  return (
    <div className="challenges-page">
      <header className="challenges-header">
        <div>
          <h1>Challenges</h1>
          <p>Learn new skills, complete challenges and earn UNI COIN.</p>
        </div>
        <span>🎯</span>
      </header>

      <div className="challenge-grid">
        {challenges.map(challenge => {
          const status = statuses[challenge.id] || 'Not Started'

          return (
            <div className="challenge-card" key={challenge.id}>
              <div className="challenge-icon">{challenge.icon}</div>

              <span className="challenge-category">
                {challenge.category}
              </span>

              <h2>{challenge.title}</h2>
              <p>{challenge.description}</p>

              <div className="challenge-info">
                <span>📊 {challenge.level}</span>
                <strong>🏆 {challenge.reward} UNIC</strong>
              </div>

              <p><strong>Status:</strong> {status}</p>

              {status === 'Not Started' && (
                <button
                  type="button"
                  onClick={() => startChallenge(challenge.id)}
                >
                  Start Challenge
                </button>
              )}

              {status === 'In Progress' && (
                <button
                  type="button"
                  onClick={() => completeChallenge(challenge.id)}
                >
                  Complete Challenge
                </button>
              )}

              {status === 'Completed' && (
                <button type="button" disabled>
                  Completed ✓
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Challenges
