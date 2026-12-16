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

const SEPOLIA_CHAIN_ID = '0xaa36a7'

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback))
  } catch {
    return fallback
  }
}

function Challenges() {
  const currentUser = readJson('unic-current-user', null)
  const studentName = currentUser?.name || 'Student'
  const studentEmail = currentUser?.email || ''
  const statusKey = `unic-challenge-statuses-${studentEmail || 'guest'}`

  const [statuses, setStatuses] = useState(() =>
    readJson(statusKey, readJson('unic-challenge-statuses', {}))
  )
  const [message, setMessage] = useState('')

  useEffect(() => {
    localStorage.setItem(statusKey, JSON.stringify(statuses))
  }, [statuses, statusKey])

  const startChallenge = id => {
    setMessage('')
    setStatuses(previous => ({
      ...previous,
      [id]: 'In Progress',
    }))
  }

  const completeChallenge = async challenge => {
    setMessage('')

    if (!currentUser?.email) {
      setMessage('Please log in to your student account first.')
      return
    }

    if (!window.ethereum) {
      setMessage('MetaMask is required. Install or unlock MetaMask, then connect your wallet from the Dashboard.')
      return
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' })
      if (!accounts.length) {
        setMessage('Please connect your MetaMask wallet from the Dashboard first.')
        return
      }

      const chainId = await window.ethereum.request({ method: 'eth_chainId' })
      if (chainId !== SEPOLIA_CHAIN_ID) {
        setMessage('Please switch MetaMask to the Sepolia Testnet.')
        return
      }

      const walletAddress = accounts[0]
      const pending = readJson('unic-pending-rewards', [])
      const alreadyRequested = pending.some(item =>
        item.studentEmail === studentEmail &&
        item.challengeId === challenge.id &&
        item.status !== 'Rejected'
      )

      if (alreadyRequested) {
        setMessage('A reward request for this challenge has already been submitted.')
        setStatuses(previous => ({ ...previous, [challenge.id]: 'Completed' }))
        return
      }

      const request = {
        id: `${Date.now()}-${challenge.id}`,
        challengeId: challenge.id,
        student: studentName,
        studentEmail,
        achievement: challenge.title,
        amount: challenge.reward,
        walletAddress,
        status: 'Pending',
        date: new Date().toLocaleString(),
      }

      localStorage.setItem(
        'unic-pending-rewards',
        JSON.stringify([request, ...pending])
      )

      setStatuses(previous => ({
        ...previous,
        [challenge.id]: 'Completed',
      }))
      setMessage(`${challenge.title} completed. Your ${challenge.reward} UNIC reward request is now Pending Admin Approval.`)
    } catch (error) {
      setMessage(error?.message || 'Could not submit the reward request.')
    }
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

      {message && (
        <div role="status" style={{ padding: '12px 16px', marginBottom: 18, borderRadius: 10, background: '#172b46', color: '#f2d27b' }}>
          {message}
        </div>
      )}

      <div className="challenge-grid">
        {challenges.map(challenge => {
          const status = statuses[challenge.id] || 'Not Started'

          return (
            <div className="challenge-card" key={challenge.id}>
              <div className="challenge-icon">{challenge.icon}</div>
              <span className="challenge-category">{challenge.category}</span>
              <h2>{challenge.title}</h2>
              <p>{challenge.description}</p>

              <div className="challenge-info">
                <span>📊 {challenge.level}</span>
                <strong>🏆 {challenge.reward} UNIC</strong>
              </div>

              <p><strong>Status:</strong> {status}</p>

              {status === 'Not Started' && (
                <button type="button" onClick={() => startChallenge(challenge.id)}>
                  Start Challenge
                </button>
              )}

              {status === 'In Progress' && (
                <button type="button" onClick={() => completeChallenge(challenge)}>
                  Complete Challenge & Request Reward
                </button>
              )}

              {status === 'Completed' && (
                <button type="button" disabled>
                  Completed ✓ · Reward Requested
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
