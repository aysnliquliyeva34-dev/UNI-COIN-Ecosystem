
import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import './Dashboard.css'

const CONTRACT_ADDRESS = '0x79C05394dd4ED5Bdc3a79c2FBf0b0b6bFcc7E390'
const SEPOLIA_CHAIN_ID = 11155111n

const TOKEN_ABI = [
  'function balanceOf(address account) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
]

function Dashboard() {
  const navigate = useNavigate()

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('unic-current-user')) || null
    } catch {
      return null
    }
  })

  const [transactions, setTransactions] = useState([])
  const [activities, setActivities] = useState([])
  const [challengeStatuses, setChallengeStatuses] = useState({})

  const [walletAddress, setWalletAddress] = useState('')
  const [walletBalance, setWalletBalance] = useState(null)
  const [walletLoading, setWalletLoading] = useState(false)
  const [walletError, setWalletError] = useState('')

  const studentName = currentUser?.name || 'Student Name'
  const studentEmail = currentUser?.email || 'student@university.edu'

  const loadData = () => {
    try {
      const savedTransactions = JSON.parse(
        localStorage.getItem('admin-transactions') || '[]'
      )

      const savedActivities = JSON.parse(
        localStorage.getItem('admin-activities') || '[]'
      )

      const savedChallenges = JSON.parse(
        localStorage.getItem('unic-challenge-statuses') || '{}'
      )

      setTransactions(
        savedTransactions.filter(item => item.student === studentName)
      )

      setActivities(
        savedActivities.filter(item => item.student === studentName)
      )

      setChallengeStatuses(savedChallenges)
    } catch {
      setTransactions([])
      setActivities([])
      setChallengeStatuses({})
    }
  }

  const readWalletBalance = async (address) => {
    const provider = new ethers.BrowserProvider(window.ethereum)
    const network = await provider.getNetwork()

    if (network.chainId !== SEPOLIA_CHAIN_ID) {
      throw new Error('Please connect to Ethereum Sepolia Testnet.')
    }

    const contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      TOKEN_ABI,
      provider
    )

    const [rawBalance, decimals] = await Promise.all([
      contract.balanceOf(address),
      contract.decimals(),
    ])

    setWalletBalance(ethers.formatUnits(rawBalance, decimals))
  }

  const connectWallet = async () => {
    setWalletError('')

    if (!window.ethereum) {
      setWalletError('MetaMask is not installed. Please install MetaMask.')
      return
    }

    try {
      setWalletLoading(true)

      await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      let chainId = BigInt(
        await window.ethereum.request({ method: 'eth_chainId' })
      )

      if (chainId !== SEPOLIA_CHAIN_ID) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0xaa36a7' }],
          })
        } catch (switchError) {
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: '0xaa36a7',
                chainName: 'Sepolia Test Network',
                nativeCurrency: {
                  name: 'Sepolia ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              }],
            })
          } else {
            throw switchError
          }
        }
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const address = await signer.getAddress()

      setWalletAddress(address)

      await readWalletBalance(address)
    } catch (error) {
      setWalletError(error.message || 'Wallet connection failed.')
      setWalletAddress('')
      setWalletBalance(null)
    } finally {
      setWalletLoading(false)
    }
  }

  useEffect(() => {
    loadData()

    window.addEventListener('focus', loadData)

    return () => {
      window.removeEventListener('focus', loadData)
    }
  }, [studentName])

  useEffect(() => {
    if (!window.ethereum) return

    const checkExistingWallet = async () => {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts',
        })

        if (accounts.length > 0) {
          const chainId = BigInt(
            await window.ethereum.request({ method: 'eth_chainId' })
          )

          if (chainId === SEPOLIA_CHAIN_ID) {
            setWalletAddress(accounts[0])
            await readWalletBalance(accounts[0])
          }
        }
      } catch {
        setWalletError('Could not read wallet information.')
      }
    }

    const handleAccountsChanged = async (accounts) => {
      setWalletError('')
      setWalletBalance(null)

      if (accounts.length === 0) {
        setWalletAddress('')
        return
      }

      setWalletAddress(accounts[0])

      try {
        await readWalletBalance(accounts[0])
      } catch (error) {
        setWalletError(error.message)
      }
    }

    const handleChainChanged = () => {
      window.location.reload()
    }

    checkExistingWallet()

    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    }
  }, [])

  const logout = () => {
    localStorage.removeItem('unic-current-user')
    setCurrentUser(null)
    navigate('/login')
  }

  const demoBalance = transactions.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  ) + (studentName === 'Ali Mammadov' ? 450 : 0)

  const completedChallenges = Object.values(challengeStatuses).filter(
    status => status === 'Completed'
  ).length

  const recentActivities = [
    ...transactions.map(item => ({
      id: `reward-${item.id}`,
      title: item.achievement,
      description: 'Reward approved by Admin',
      date: item.date || '',
      amount: Number(item.amount || 0),
    })),

    ...activities.map(item => ({
      id: `activity-${item.id}`,
      title: item.achievement,
      description: `Activity status: ${item.status}`,
      date: item.date || '',
      amount: 0,
    })),
  ].sort((a, b) => {
    return new Date(b.date) - new Date(a.date)
  }).slice(0, 5)

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>🎓 UNI COIN</h2>

        <nav>
          <Link to="/dashboard">Overview</Link>
          <Link to="/achievements">My Achievements</Link>
          <Link to="/rewards">Reward History</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <Link to="/challenges">Challenges</Link>
          <Link to="/notifications">Notifications 🔔</Link>
          <Link to="/profile">Profile</Link>
        </nav>

        <button className="logout" onClick={logout}>
          Log Out
        </button>
      </aside>

      <main className="dashboard-main" id="overview">
        <header className="dashboard-header">
          <div>
            <h1>Student Dashboard</h1>
            <p>Welcome back, {studentName}!</p>
            <small>{studentEmail}</small>
          </div>

          <div className="student-avatar">
            {studentName.charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="balance-card">
          <p>My UNIC Blockchain Balance</p>

          {walletBalance !== null ? (
            <h2>{Number(walletBalance).toLocaleString()} UNIC</h2>
          ) : (
            <h2>Wallet Not Connected</h2>
          )}

          <span>Ethereum Sepolia Testnet</span>

          <button
            type="button"
            onClick={connectWallet}
            disabled={walletLoading}
          >
            {walletLoading
              ? 'Connecting...'
              : walletAddress
                ? 'Refresh Wallet Balance'
                : '🦊 Connect MetaMask'}
          </button>

          {walletAddress && (
            <p>
              Connected: {walletAddress.slice(0, 6)}...
              {walletAddress.slice(-4)}
            </p>
          )}

          {walletError && <p>{walletError}</p>}
        </section>

        <section className="dashboard-stats">
          <div className="stat-card">
            <span>🏆</span>
            <h3>{activities.length}</h3>
            <p>Achievements</p>
          </div>

          <div className="stat-card">
            <span>🎯</span>
            <h3>{completedChallenges}</h3>
            <p>Completed Challenges</p>
          </div>

          <div className="stat-card">
            <span>⭐</span>
            <h3>{transactions.length}</h3>
            <p>Rewards Received</p>
          </div>
        </section>

        <section className="activity-section" id="rewards">
          <h2>Recent Activity</h2>

          {recentActivities.length === 0 ? (
            <p>No recent activity yet.</p>
          ) : (
            recentActivities.map(item => (
              <div className="activity-item" key={item.id}>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {item.date && <small>{item.date}</small>}
                </div>

                {item.amount > 0 && (
                  <strong>+{item.amount} UNIC</strong>
                )}
              </div>
            ))
          )}
        </section>

        <p>
          Demo reward ledger: {demoBalance.toLocaleString()} UNIC
        </p>
      </main>
    </div>
  )
}

export default Dashboard
