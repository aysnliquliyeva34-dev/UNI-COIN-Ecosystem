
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

  // Real blockchain wallet states
  const [treasuryWallet, setTreasuryWallet] = useState('')
  const [treasuryOnChainBalance, setTreasuryOnChainBalance] = useState(null)
  const [recipientAddress, setRecipientAddress] = useState('')
  const [tokenAmount, setTokenAmount] = useState('')
  const [transferLoading, setTransferLoading] = useState(false)
  const [transferMessage, setTransferMessage] = useState('')
  const [transactionHash, setTransactionHash] = useState('')

  const baseStudents = [
    {
      id: 1,
      name: 'Ali Mammadov',
      email: 'ali@university.edu',
      department: 'Information Security',
      balance: 450,
    },
    {
      id: 2,
      name: 'Leyla Hasanli',
      email: 'leyla@university.edu',
      department: 'Computer Science',
      balance: 720,
    },
    {
      id: 3,
      name: 'Murad Aliyev',
      email: 'murad@university.edu',
      department: 'Information Security',
      balance: 300,
    },
  ]

  const students = baseStudents.map(student => {
    const earned = transactions
      .filter(item => item.student === student.name)
      .reduce((total, item) => total + Number(item.amount || 0), 0)

    return {
      ...student,
      balance: student.balance + earned,
    }
  })

  const menuItems = [
    'Overview',
    'Students',
    'Reward Approval',
    'Activity Verification',
    'Token Distribution',
    'Transactions',
  ]

  useEffect(() => {
    localStorage.setItem('admin-rewards', JSON.stringify(rewards))
  }, [rewards])

  useEffect(() => {
    localStorage.setItem('admin-activities', JSON.stringify(activities))
  }, [activities])

  useEffect(() => {
    localStorage.setItem('admin-treasury', JSON.stringify(treasuryBalance))
  }, [treasuryBalance])

  useEffect(() => {
    localStorage.setItem('admin-distributed', JSON.stringify(distributedTotal))
  }, [distributedTotal])

  useEffect(() => {
    localStorage.setItem('admin-transactions', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    const refreshRequests = () => {
      setCtfRequests(readSavedData('unic-pending-rewards', []))
    }
    refreshRequests()
    window.addEventListener('focus', refreshRequests)
    return () => window.removeEventListener('focus', refreshRequests)
  }, [])

  // Connect MetaMask treasury wallet
  const connectTreasuryWallet = async () => {
    setTransferMessage('')
    setTransactionHash('')

    if (!window.ethereum) {
      setTransferMessage('Please install MetaMask.')
      return
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      if (!accounts.length) {
        throw new Error('No wallet account selected.')
      }

      let chainId = await window.ethereum.request({
        method: 'eth_chainId',
      })

      if (chainId !== '0xaa36a7') {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }],
        })
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const address = await signer.getAddress()

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        TOKEN_ABI,
        provider
      )

      const [balance, decimals] = await Promise.all([
        contract.balanceOf(address),
        contract.decimals(),
      ])

      setTreasuryWallet(address)
      setTreasuryOnChainBalance(
        ethers.formatUnits(balance, decimals)
      )

      setTransferMessage('Treasury wallet connected successfully!')
    } catch (error) {
      setTransferMessage(
        error.shortMessage || error.message || 'Wallet connection failed.'
      )
    }
  }

  // Send real UNIC tokens
  const sendTokens = async () => {
    setTransferMessage('')
    setTransactionHash('')

    if (!window.ethereum) {
      setTransferMessage('MetaMask is not installed.')
      return
    }

    if (!ethers.isAddress(recipientAddress)) {
      setTransferMessage('Please enter a valid wallet address.')
      return
    }

    if (!tokenAmount || !Number.isFinite(Number(tokenAmount)) || Number(tokenAmount) <= 0) {
      setTransferMessage('Enter a valid token amount.')
      return
    }

    try {
      setTransferLoading(true)

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const address = await signer.getAddress()

      const network = await provider.getNetwork()

      if (network.chainId !== 11155111n) {
        throw new Error('Please switch MetaMask to Sepolia.')
      }

      if (
        treasuryWallet &&
        address.toLowerCase() !== treasuryWallet.toLowerCase()
      ) {
        throw new Error('Please switch to the connected treasury wallet.')
      }

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        TOKEN_ABI,
        signer
      )

      const decimals = await contract.decimals()
      const amount = ethers.parseUnits(tokenAmount, decimals)

      const balance = await contract.balanceOf(address)

      if (balance < amount) {
        throw new Error('Insufficient UNIC balance in treasury wallet.')
      }

      const transaction = await contract.transfer(
        recipientAddress,
        amount
      )

      setTransferMessage('Transaction submitted. Waiting for confirmation...')

      await transaction.wait()

      setTransactionHash(transaction.hash)

      const newBalance = await contract.balanceOf(address)

      setTreasuryOnChainBalance(
        ethers.formatUnits(newBalance, decimals)
      )

      setTransferMessage('UNIC tokens transferred successfully!')

      setTokenAmount('')
      setRecipientAddress('')
    } catch (error) {
      setTransferMessage(
        error.reason ||
        error.shortMessage ||
        error.message ||
        'Token transfer failed.'
      )
    } finally {
      setTransferLoading(false)
    }
  }

  const updateReward = (id, status) => {
    const selectedReward = rewards.find(item => item.id === id)

    if (!selectedReward || selectedReward.status !== 'Pending') {
      return
    }

    if (status === 'Approved') {
      if (selectedReward.reward > treasuryBalance) {
        alert('Insufficient treasury balance!')
        return
      }

      const newTransaction = {
        id: Date.now(),
        student: selectedReward.student,
        achievement: selectedReward.achievement,
        amount: selectedReward.reward,
        date: new Date().toLocaleString(),
      }

      setTransactions(current => [newTransaction, ...current])
      setTreasuryBalance(current => current - selectedReward.reward)
      setDistributedTotal(current => current + selectedReward.reward)
    }

    setRewards(current =>
      current.map(item =>
        item.id === id ? { ...item, status } : item
      )
    )
  }

  // Approve a student's CTF reward and send real ERC-20 tokens on Sepolia.
  const approveAndSendCtfReward = async (request) => {
    setRequestMessage('')

    if (!window.ethereum) {
      setRequestMessage('MetaMask is not installed.')
      return
    }

    if (!ethers.isAddress(request.walletAddress)) {
      setRequestMessage('This reward request does not contain a valid student wallet address.')
      return
    }

    try {
      setRequestLoadingId(request.id)

     const accounts = await window.ethereum.request({
  method: 'eth_requestAccounts'
})

const adminAccount = accounts.find(
  (address) =>
    address.toLowerCase() === ADMIN_WALLET_ADDRESS.toLowerCase()
)

if (!adminAccount) {
  throw new Error(
    'Admin Account 2 is not connected. Please connect Account 2 in MetaMask.'
  )
}

const provider = new ethers.BrowserProvider(window.ethereum)
const signer = await provider.getSigner(adminAccount)
const adminAddress = await signer.getAddress()
const network = await provider.getNetwork()

      if (adminAddress.toLowerCase() !== ADMIN_WALLET_ADDRESS.toLowerCase()) {
        throw new Error('Please switch MetaMask to the authorized Admin wallet (Account 2).')
      }

      if (adminAddress.toLowerCase() === request.walletAddress.toLowerCase()) {
        throw new Error('Admin and student wallets cannot be the same.')
      }

      if (network.chainId !== 11155111n) {
        throw new Error('Please switch MetaMask to Ethereum Sepolia.')
      }

      const contract = new ethers.Contract(CONTRACT_ADDRESS, TOKEN_ABI, signer)
      const decimals = await contract.decimals()
      const amount = ethers.parseUnits(String(request.amount), decimals)
      const balance = await contract.balanceOf(adminAddress)

      if (balance < amount) {
        throw new Error(`Insufficient UNIC balance. The connected Admin wallet needs at least ${request.amount} UNIC.`)
      }

      const latestRequests = readSavedData('unic-pending-rewards', [])
      const latestRequest = latestRequests.find(item => item.id === request.id)
      if (!latestRequest || latestRequest.status !== 'Pending') {
        throw new Error('This reward request is no longer pending.')
      }

      const tx = await contract.transfer(request.walletAddress, amount)
      setRequestMessage('Transaction submitted. Waiting for Sepolia confirmation...')
      const receipt = await tx.wait()

      if (!receipt || receipt.status !== 1) {
        throw new Error('The blockchain transaction was not successful.')
      }

      const paidAt = new Date().toLocaleString()
      const updatedRequests = latestRequests.map(item =>
        item.id === request.id
          ? { ...item, status: 'Approved', txHash: tx.hash, paidAt, approvedBy: adminAddress }
          : item
      )
      localStorage.setItem('unic-pending-rewards', JSON.stringify(updatedRequests))
      setCtfRequests(updatedRequests)

      const newTransaction = {
        id: `chain-${request.id}`,
        student: request.student,
        studentEmail: request.studentEmail,
        achievement: request.achievement,
        amount: request.amount,
        walletAddress: request.walletAddress,
        date: paidAt,
        txHash: tx.hash,
        type: 'On-chain CTF reward',
      }
      const savedTransactions = readSavedData('admin-transactions', [])
      const withoutDuplicate = savedTransactions.filter(item => item.id !== newTransaction.id)
      const updatedTransactions = [newTransaction, ...withoutDuplicate]
      localStorage.setItem('admin-transactions', JSON.stringify(updatedTransactions))
      setTransactions(updatedTransactions)

      setRequestMessage(`Success! ${request.amount} UNIC sent to ${request.student}. Transaction confirmed on Sepolia.`)
    } catch (error) {
      setRequestMessage(
        error?.reason || error?.shortMessage || error?.message || 'Could not send the reward.'
      )
    } finally {
      setRequestLoadingId(null)
    }
  }

  const updateActivity = (id, status) => {
    setActivities(current =>
      current.map(item =>
        item.id === id ? { ...item, status } : item
      )
    )
  }

  const pendingRewards =
    rewards.filter(item => item.status === 'Pending').length +
    ctfRequests.filter(item => item.status === 'Pending').length

  const pendingActivities = activities.filter(
    item => item.status === 'Pending'
  ).length

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>🎓 UNI COIN</h2>
        <span className="admin-label">ADMIN PANEL</span>

        <nav>
          {menuItems.map(item => (
            <button
              key={item}
              className={activeTab === item ? 'active' : ''}
              onClick={() => setActiveTab(item)}
            >
              {item === 'Overview' ? '📊' :
                item === 'Students' ? '👥' :
                item === 'Reward Approval' ? '🏆' :
                item === 'Activity Verification' ? '🔍' :
                item === 'Token Distribution' ? '🪙' : '📜'}
              {' '}{item}
            </button>
          ))}
        </nav>

        <a href="/dashboard" className="admin-back">
          ← Back to Dashboard
        </a>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>{activeTab}</h1>
            <p>Manage your UNI COIN ecosystem.</p>
          </div>

          <div className="admin-avatar">A</div>
        </header>

        {activeTab === 'Overview' && (
          <>
            <section className="admin-stats">
              <div className="admin-stat-card">
                <span>👥</span>
                <h2>125</h2>
                <p>Total Students</p>
              </div>

              <div className="admin-stat-card">
                <span>🏆</span>
                <h2>{pendingRewards}</h2>
                <p>Pending Rewards</p>
              </div>

              <div className="admin-stat-card">
                <span>🪙</span>
                <h2>{distributedTotal.toLocaleString()}</h2>
                <p>Distributed UNIC (Demo)</p>
              </div>

              <div className="admin-stat-card">
                <span>📋</span>
                <h2>{pendingActivities}</h2>
                <p>Pending Activities</p>
              </div>
            </section>

            <section className="admin-section">
              <h2>Recent Students</h2>

              {students.map(student => (
                <div className="admin-row" key={student.id}>
                  <div>
                    <h3>{student.name}</h3>
                    <p>{student.department}</p>
                  </div>

                  <strong>{student.balance.toLocaleString()} UNIC</strong>
                </div>
              ))}
            </section>
          </>
        )}

        {activeTab === 'Students' && (
          <section className="admin-section">
            <h2>Student Management</h2>

            {students.map(student => (
              <div className="admin-row" key={student.id}>
                <div>
                  <h3>{student.name}</h3>
                  <p>{student.email}</p>
                  <small>{student.department}</small>
                </div>

                <strong>{student.balance.toLocaleString()} UNIC</strong>
              </div>
            ))}
          </section>
        )}

        {activeTab === 'Reward Approval' && (
          <section className="admin-section">
            <h2>Pending Reward Requests</h2>

            <div style={{ margin: '18px 0', padding: 16, borderRadius: 12, background: '#172b46' }}>
              <h3>CTF Reward Requests — Real Blockchain Transfer</h3>
              <p>Review the student's wallet address. Approving sends real UNIC from the connected Admin wallet on Sepolia.</p>
              {requestMessage && <p role="status" style={{ color: '#f2d27b', overflowWrap: 'anywhere' }}>{requestMessage}</p>}
              {ctfRequests.filter(item => item.status === 'Pending').length === 0 ? (
                <p>No pending CTF reward requests.</p>
              ) : (
                ctfRequests.filter(item => item.status === 'Pending').map(request => (
                  <div className="admin-row reward-row" key={request.id}>
                    <div style={{ minWidth: 0 }}>
                      <h3>{request.student} · {request.achievement}</h3>
                      <p>{request.studentEmail}</p>
                      <strong>{request.amount} UNIC</strong>
                      <small style={{ display: 'block', overflowWrap: 'anywhere' }}>Student wallet: {request.walletAddress}</small>
                      <small>Submitted: {request.date}</small>
                    </div>
                    <div className="reward-actions">
                      <span className="reward-status pending">Pending</span>
                      <button
                        className="approve-btn"
                        type="button"
                        disabled={requestLoadingId === request.id}
                        onClick={() => approveAndSendCtfReward(request)}
                      >
                        {requestLoadingId === request.id ? 'Sending...' : 'Approve & Send'}
                      </button>
                    </div>
                  </div>
                ))
              )}
              <h3 style={{ marginTop: 18 }}>Processed CTF Rewards</h3>
              {ctfRequests.filter(item => item.status === 'Approved').map(request => (
                <div className="admin-row" key={request.id}>
                  <div>
                    <strong>{request.student} · {request.amount} UNIC</strong>
                    <p>{request.achievement} · {request.status}</p>
                    {request.txHash && (
                      <a href={`https://sepolia.etherscan.io/tx/${request.txHash}`} target="_blank" rel="noreferrer">
                        View confirmed transaction on Etherscan
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {rewards.length === 0 ? (
              <p>No reward requests.</p>
            ) : (
              rewards.map(item => (
                <div className="admin-row reward-row" key={item.id}>
                  <div>
                    <h3>{item.student}</h3>
                    <p>{item.achievement}</p>
                    <strong>{item.reward} UNIC</strong>
                  </div>

                  <div className="reward-actions">
                    <span className={`reward-status ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>

                    {item.status === 'Pending' && (
                      <>
                        <button
                          className="approve-btn"
                          onClick={() => updateReward(item.id, 'Approved')}
                        >
                          Approve
                        </button>

                        <button
                          className="reject-btn"
                          onClick={() => updateReward(item.id, 'Rejected')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === 'Activity Verification' && (
          <section className="admin-section">
            <h2>Activity Verification</h2>
            <p>Review student activities and submitted evidence.</p>

            {activities.length === 0 ? (
              <p>No activities submitted.</p>
            ) : (
              activities.map(item => (
                <div className="admin-row reward-row" key={item.id}>
                  <div>
                    <h3>{item.student}</h3>
                    <p>{item.activity || item.achievement}</p>
                    <small>Evidence: {item.evidence || item.achievement}</small>
                  </div>

                  <div className="reward-actions">
                    <span className={`reward-status ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>

                    {item.status === 'Pending' && (
                      <>
                        <button
                          className="approve-btn"
                          onClick={() => updateActivity(item.id, 'Verified')}
                        >
                          Verify
                        </button>

                        <button
                          className="reject-btn"
                          onClick={() => updateActivity(item.id, 'Rejected')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === 'Token Distribution' && (
          <section className="admin-section">
            <h2>Token Distribution</h2>
            <p>Send real UNI COIN tokens on Sepolia Testnet.</p>

            <div className="distribution-card">
              <h3>Demo Treasury Balance</h3>
              <h2>{treasuryBalance.toLocaleString()} UNIC</h2>
              <p>Local demo balance — not a blockchain balance.</p>
            </div>

            <div className="distribution-card">
              <h3>Blockchain Treasury Wallet</h3>

              {treasuryWallet ? (
                <>
                  <p>{treasuryWallet}</p>
                  <h2>
                    {treasuryOnChainBalance ?? 'Loading...'} UNIC
                  </h2>
                </>
              ) : (
                <p>Wallet not connected.</p>
              )}

              <button
                type="button"
                onClick={connectTreasuryWallet}
              >
                🦊 {treasuryWallet ? 'Refresh Wallet' : 'Connect Treasury MetaMask'}
              </button>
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
