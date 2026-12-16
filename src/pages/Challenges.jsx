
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
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    )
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

  const [rewardRequests, setRewardRequests] = useState(() =>
    readJson('unic-pending-rewards', [])
  )

  const [message, setMessage] = useState('')
  const [loadingChallengeId, setLoadingChallengeId] = useState(null)

  useEffect(() => {
    localStorage.setItem(statusKey, JSON.stringify(statuses))
  }, [statuses, statusKey])

  // Refresh reward requests when the page becomes active.
  useEffect(() => {
    const refreshRequests = () => {
      setRewardRequests(
        readJson('unic-pending-rewards', [])
      )
    }

    window.addEventListener('focus', refreshRequests)
    window.addEventListener('storage', refreshRequests)

    return () => {
      window.removeEventListener('focus', refreshRequests)
      window.removeEventListener('storage', refreshRequests)
    }
  }, [])

  // Find the existing reward request for a challenge.
  const getRewardRequest = (challengeId) => {
    return rewardRequests.find(item =>
      item.studentEmail === studentEmail &&
      item.challengeId === challengeId &&
      item.status !== 'Rejected'
    )
  }

  const startChallenge = (id) => {
    setMessage('')

    setStatuses(previous => ({
      ...previous,
      [id]: 'In Progress',
    }))
  }

  // Submit a reward request to the Admin panel.
  const requestReward = async (challenge) => {
    setMessage('')

    if (!currentUser?.email) {
      setMessage('Please log in to your student account first.')
      return
    }

    if (!window.ethereum) {
      setMessage('MetaMask is required. Please install MetaMask.')
      return
    }

    try {
      setLoadingChallengeId(challenge.id)

      const accounts = await window.ethereum.request({
        method: 'eth_accounts',
      })

      if (!accounts.length) {
        throw new Error(
          'Please connect your MetaMask wallet from the Dashboard first.'
        )
      }

      const chainId = await window.ethereum.request({
        method: 'eth_chainId',
      })

      if (chainId !== SEPOLIA_CHAIN_ID) {
        throw new Error(
          'Please switch MetaMask to the Sepolia Testnet.'
        )
      }

      const walletAddress = accounts[0]

      const pending = readJson('unic-pending-rewards', [])

      const existingRequest = pending.find(item =>
        item.studentEmail === studentEmail &&
        item.challengeId === challenge.id &&
        item.status !== 'Rejected'
      )

      if (existingRequest) {
        setRewardRequests(pending)

        if (existingRequest.status === 'Approved') {
          setMessage(
            'This reward has already been approved and processed.'
          )
        } else {
          setMessage(
            'A reward request for this challenge is already pending.'
          )
        }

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

      const updatedRequests = [request, ...pending]

      localStorage.setItem(
        'unic-pending-rewards',
        JSON.stringify(updatedRequests)
      )

      setRewardRequests(updatedRequests)

      setStatuses(previous => ({
        ...previous,
        [challenge.id]: 'Completed',
      }))

      setMessage(
        `Success! Your ${challenge.reward} UNIC reward request has been submitted. Waiting for Admin approval.`
      )

    } catch (error) {
      setMessage(
        error?.message || 'Could not submit the reward request.'
      )
    } finally {
      setLoadingChallengeId(null)
    }
  }

  // Complete an in-progress challenge and request its reward.
  const completeChallenge = async (challenge) => {
    await requestReward(challenge)
  }

  return (
    <div className="challenges-page">

      <header className="challenges-header">
        <div>
          <h1>Challenges</h1>
          <p>
            Learn new skills, complete challenges and earn UNI COIN.
          </p>
        </div>

        <span>🎯</span>
      </header>

      {message && (
        <div
          role="status"
          style={{
            padding: '12px 16px',
            marginBottom: 18,
            borderRadius: 10,
            background: '#172b46',
            color: '#f2d27b',
            overflowWrap: 'anywhere',
          }}
        >
          {message}
        </div>
      )}

      <div className="challenge-grid">

        {challenges.map(challenge => {
          const status = statuses[challenge.id] || 'Not Started'
          const request = getRewardRequest(challenge.id)

          const isLoading =
            loadingChallengeId === challenge.id

          return (
            <div className="challenge-card" key={challenge.id}>

              <div className="challenge-icon">
                {challenge.icon}
              </div>

              <span className="challenge-category">
                {challenge.category}
              </span>

              <h2>{challenge.title}</h2>

              <p>{challenge.description}</p>

              <div className="challenge-info">
                <span>📊 {challenge.level}</span>
                <strong>🏆 {challenge.reward} UNIC</strong>
              </div>

              <p>
                <strong>Status:</strong> {status}
              </p>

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
                  disabled={isLoading}
                  onClick={() => completeChallenge(challenge)}
                >
                  {isLoading
                    ? 'Submitting...'
                    : 'Complete Challenge & Request Reward'}
                </button>
              )}

              {status === 'Completed' && !request && (
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => requestReward(challenge)}
                >
                  {isLoading
                    ? 'Submitting...'
                    : `Request ${challenge.reward} UNIC Reward`}
                </button>
              )}

              {status === 'Completed' && request?.status === 'Pending' && (
                <button type="button" disabled>
                  Reward Pending Admin Approval
                </button>
              )}

              {status === 'Completed' && request?.status === 'Approved' && (
                <button type="button" disabled>
                  Reward Approved ✓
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
