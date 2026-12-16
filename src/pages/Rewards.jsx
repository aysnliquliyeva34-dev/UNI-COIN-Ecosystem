
import { useState, useEffect } from 'react'
import './Rewards.css'

function Rewards() {
  const currentUser = JSON.parse(
    localStorage.getItem('unic-current-user') || 'null'
  )

  const studentName = currentUser?.name || ''

  const [transactions, setTransactions] = useState([])

  useEffect(() => {
    const loadTransactions = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem('admin-transactions') || '[]'
        )

        setTransactions(
          saved.filter(item => item.student === studentName)
        )
      } catch {
        setTransactions([])
      }
    }

    loadTransactions()
    window.addEventListener('focus', loadTransactions)

    return () => {
      window.removeEventListener('focus', loadTransactions)
    }
  }, [studentName])

  const totalRewards = transactions.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  return (
    <div className="rewards-page">
      <header className="rewards-header">
        <h1>Reward History 💰</h1>
        <p>Track all your UNI COIN rewards and transactions.</p>
      </header>

      <div className="rewards-total">
        <span>Total Rewards Earned</span>
        <h2>{totalRewards.toLocaleString()} UNIC</h2>
        <p>Your achievement journey in UNI COIN</p>
      </div>

      <h2 className="rewards-section-title">Recent Transactions</h2>

      <div className="rewards-list">
        {transactions.length === 0 ? (
          <p>No rewards received yet.</p>
        ) : (
          transactions.map(reward => (
            <div className="reward-item" key={reward.id}>
              <div className="reward-icon">🪙</div>

              <div className="reward-details">
                <h3>{reward.achievement}</h3>
                <p>{reward.txHash ? 'On-chain transfer confirmed' : 'Admin Approved'} · {reward.date}</p>
                {reward.txHash && (
                  <a
                    href={`https://sepolia.etherscan.io/tx/${reward.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View transaction on Etherscan
                  </a>
                )}
              </div>

              <div className="reward-result">
                <strong>+{reward.amount} UNIC</strong>
                <span className="completed">Completed</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Rewards
