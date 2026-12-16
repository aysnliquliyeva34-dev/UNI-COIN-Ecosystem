import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import './Admin.css'

const CONTRACT_ADDRESS = '0x79C05394dd4ED5Bdc3a79c2FBf0b0b6bFcc7E390'
const ADMIN_WALLET_ADDRESS = '0xB793186CA6b259cA6399957eE44f87334d93b20'

const TOKEN_ABI = [
  'function balanceOf(address account) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function transfer(address to, uint256 amount) returns (bool)',
]

function readSavedData(key, defaultValue) {
  try {
    const saved = localStorage.getItem(key)
    return saved !== null ? JSON.parse(saved) : defaultValue
  } catch {
    return defaultValue
  }
}

function Admin() {
  const [activeTab, setActiveTab] = useState('Overview')

  const [rewards, setRewards] = useState(() =>
    readSavedData('admin-rewards', [
      { id: 1, student: 'Ali Mammadov', achievement: 'CTF Competition', reward: 50, status: 'Pending' },
      { id: 2, student: 'Leyla Hasanli', achievement: 'Academic Excellence', reward: 100, status: 'Pending' },
      { id: 3, student: 'Murad Aliyev', achievement: 'Innovation Project', reward: 150, status: 'Pending' },
    ])
  )

  const [activities, setActivities] = useState(() =>
    readSavedData('admin-activities', [
      {
        id: 1,
        student: 'Ali Mammadov',
        activity: 'Cybersecurity CTF',
        evidence: 'CTF Competition Certificate',
        status: 'Pending',
      },
      {
        id: 2,
        student: 'Murad Aliyev',
        activity: 'Innovation Project',
        evidence: 'Project Documentation',
        status: 'Pending',
      },
      {
        id: 3,
        student: 'Leyla Hasanli',
        activity: 'Coding Challenge',
        evidence: 'Competition Result',
        status: 'Pending',
      },
    ]).map(item => ({
      ...item,
      achievement: item.achievement || item.evidence || item.activity,
      status: item.status === 'Approved' ? 'Verified' : item.status,
    }))
  )

  const [treasuryBalance, setTreasuryBalance] = useState(() =>
    readSavedData('admin-treasury', 99900)
  )

  const [distributedTotal, setDistributedTotal] = useState(() =>
    readSavedData('admin-distributed', 25400)
  )

  const [transactions, setTransactions] = useState(() =>
    readSavedData('admin-transactions', [
      {
        id: 1,
        student: 'Ali Mammadov',
        achievement: 'CTF Competition',
        amount: 50,
        date: 'Previous demo transaction',
      },
      {
        id: 2,
        student: 'Leyla Hasanli',
        achievement: 'Academic Excellence',
        amount: 100,
        date: 'Previous demo transaction',
      },
    ])
  )

  const [ctfRequests, setCtfRequests] = useState(() =>
    readSavedData('unic-pending-rewards', [])
  )
  const [requestLoadingId, setRequestLoadingId] = useState(null)
  const [requestMessage, setRequestMessage] = useState('')
              </div>

            <div className="distribution-card">
              <h3>Send UNIC Tokens</h3>

              <label>Student Wallet Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={recipientAddress}
                onChange={e => setRecipientAddress(e.target.value)}
              />

              <label>Amount (UNIC)</label>
              <input
                type="number"
                min="0"
                step="any"
                placeholder="Enter token amount"
                value={tokenAmount}
                onChange={e => setTokenAmount(e.target.value)}
              />

              <button
                type="button"
                onClick={sendTokens}
                disabled={transferLoading}
              >
                {transferLoading ? 'Sending...' : 'Send UNIC'}
              </button>

              {transferMessage && (
                <p>{transferMessage}</p>
              )}

              {transactionHash && (
                <p>
                  Transaction:
                  {' '}
                  <a
                    href={`https://sepolia.etherscan.io/tx/${transactionHash}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on Etherscan
                  </a>
                </p>
              )}
            </div>

            <div className="distribution-card">
              <h3>Total Demo Distributed</h3>
              <h2>{distributedTotal.toLocaleString()} UNIC</h2>
              <p>This figure tracks local demo approvals, not on-chain transfers.</p>
            </div>
          </section>
        )}

        {activeTab === 'Transactions' && (
          <section className="admin-section">
            <h2>Transaction History</h2>
            <p>Approved demo reward distributions appear here.</p>

            {transactions.length === 0 ? (
              <p>No transactions yet.</p>
            ) : (
              transactions.map(item => (
                <div className="admin-row" key={item.id}>
                  <div>
                    <h3>Reward Distribution</h3>
                    <p>{item.student} · {item.achievement}</p>
                    <small>{item.date}</small>
                    {item.txHash && (
                      <small>
                        <a href={`https://sepolia.etherscan.io/tx/${item.txHash}`} target="_blank" rel="noreferrer">
                          View on Etherscan
                        </a>
                      </small>
                    )}
                  </div>

                  <strong>+{item.amount} UNIC</strong>
                </div>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  )
}

export default Admin
