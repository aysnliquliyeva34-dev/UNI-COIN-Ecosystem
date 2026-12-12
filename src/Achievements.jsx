
import { useState, useEffect } from 'react'
import './Achievements.css'

function Achievements() {
  const [activities, setActivities] = useState([])
  const [transactions, setTransactions] = useState([])

  const loadData = () => {
    try {
      const savedActivities = JSON.parse(
        localStorage.getItem('admin-activities') || '[]'
      )

      const savedTransactions = JSON.parse(
        localStorage.getItem('admin-transactions') || '[]'
      )

      setActivities(savedActivities)
      setTransactions(savedTransactions)
    } catch (error) {
      console.error('Achievements data error:', error)
      setActivities([])
      setTransactions([])
    }
  }

  useEffect(() => {
    loadData()

    window.addEventListener('focus', loadData)
    window.addEventListener('storage', loadData)

    return () => {
      window.removeEventListener('focus', loadData)
      window.removeEventListener('storage', loadData)
    }
  }, [])

  const verifiedCount = activities.filter(item =>
    ['verified', 'approved'].includes(
      String(item.status || '').trim().toLowerCase()
    )
  ).length

  const totalEarned = transactions.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  const getIcon = title => {
    const name = String(title || '').toLowerCase()

    if (name.includes('ctf') || name.includes('cyber')) return '🔐'
    if (name.includes('academic')) return '🏆'
    if (name.includes('innovation') || name.includes('project')) return '💡'
    if (name.includes('coding')) return '💻'

    return '🎓'
  }

  return (
    <div className="achievements-page">
      <header>
        <h1>My Achievements 🏆</h1>
        <p>Your progress, skills and accomplishments in one place.</p>
      </header>

      <div className="achievement-summary">
        <div>
          <h2>{activities.length}</h2>
          <p>Total Achievements</p>
        </div>

        <div>
          <h2>{verifiedCount}</h2>
          <p>Verified</p>
        </div>

        <div>
          <h2>{totalEarned.toLocaleString()}</h2>
          <p>UNIC Earned</p>
        </div>
      </div>

      <h2 className="section-title">Achievement History</h2>

      <div className="achievement-list">
        {activities.length === 0 ? (
          <p>No achievements submitted yet.</p>
        ) : (
          activities.map((item, index) => {
            const relatedReward = transactions
              .filter(reward =>
                reward.student === item.student &&
                reward.achievement === item.achievement
              )
              .reduce(
                (total, reward) => total + Number(reward.amount || 0),
                0
              )

            const isVerified = ['verified', 'approved'].includes(
              String(item.status || '').trim().toLowerCase()
            )

            return (
              <div className="achievement-card" key={item.id || index}>
                <span className="achievement-icon">
                  {getIcon(item.achievement || item.activity)}
                </span>

                <div className="achievement-details">
                  <h3>{item.achievement || item.activity}</h3>
                  <p>{item.student}</p>
                  <p>{item.evidence || 'Student achievement submission.'}</p>
                  <small>{item.date || 'December 2026'}</small>
                </div>

                <div className="achievement-result">
                  <strong>
                    {relatedReward > 0 ? `+${relatedReward} UNIC` : '—'}
                  </strong>

                  <span className={isVerified ? 'verified' : 'pending'}>
                    {isVerified ? 'Verified' : item.status || 'Pending'}
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Achievements
