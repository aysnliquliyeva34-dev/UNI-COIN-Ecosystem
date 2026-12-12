
import { useState, useEffect } from 'react'
import './Notifications.css'

function Notifications() {
  const currentUser = JSON.parse(
    localStorage.getItem('unic-current-user') || 'null'
  )

  const studentName = currentUser?.name || ''
  const userKey = currentUser?.email || 'guest'

  const initialNotifications = [
    {
      id: `welcome-${userKey}`,
      icon: '🎯',
      title: 'Welcome to UNI COIN',
      message: 'Explore challenges, earn rewards and track your achievements.',
      time: 'December 2026',
      type: 'info',
    },
  ]

  const [notifications, setNotifications] = useState([])
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(`unic-read-notifications-${userKey}`) || '[]'
      )
    } catch {
      return []
    }
  })

  const [deletedIds, setDeletedIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(`unic-deleted-notifications-${userKey}`) || '[]'
      )
    } catch {
      return []
    }
  })

  const loadNotifications = () => {
    try {
      const transactions = JSON.parse(
        localStorage.getItem('admin-transactions') || '[]'
      )

      const activities = JSON.parse(
        localStorage.getItem('admin-activities') || '[]'
      )

      const rewardNotifications = transactions
        .filter(item => item.student === studentName)
        .map(item => ({
          id: `reward-${item.id}`,
          icon: '🪙',
          title: 'New Reward Received',
          message: `You received ${item.amount} UNIC for ${item.achievement}.`,
          time: item.date || 'Recently',
          type: 'success',
        }))

      const activityNotifications = activities
        .filter(item => item.student === studentName)
        .map(item => ({
          id: `activity-${item.id}`,
          icon: ['Verified', 'Approved'].includes(item.status) ? '🏆' : '⏳',
          title: ['Verified', 'Approved'].includes(item.status)
            ? 'Achievement Verified'
            : 'Achievement Submitted',
          message: `${item.achievement} — ${
            ['Verified', 'Approved'].includes(item.status)
              ? 'Your achievement has been verified.'
              : 'Your achievement is waiting for admin verification.'
          }`,
          time: item.date || 'Recently',
          type: ['Verified', 'Approved'].includes(item.status)
            ? 'success'
            : 'pending',
        }))

      const allNotifications = [
        ...initialNotifications,
        ...activityNotifications,
        ...rewardNotifications,
      ]

      setNotifications(
        allNotifications.filter(item => !deletedIds.includes(item.id))
      )
    } catch {
      setNotifications(initialNotifications)
    }
  }

  useEffect(() => {
    loadNotifications()
    window.addEventListener('focus', loadNotifications)

    return () => {
      window.removeEventListener('focus', loadNotifications)
    }
  }, [studentName, deletedIds])

  useEffect(() => {
    localStorage.setItem(
      `unic-read-notifications-${userKey}`,
      JSON.stringify(readIds)
    )
  }, [readIds, userKey])

  useEffect(() => {
    localStorage.setItem(
      `unic-deleted-notifications-${userKey}`,
      JSON.stringify(deletedIds)
    )
  }, [deletedIds, userKey])

  const unreadCount = notifications.filter(
    item => !readIds.includes(item.id)
  ).length

  const markAllRead = () => {
    setReadIds(previous => [
      ...new Set([...previous, ...notifications.map(item => item.id)]),
    ])
  }

  const markRead = id => {
    setReadIds(previous => [...new Set([...previous, id])])
  }

  const deleteNotification = id => {
    setDeletedIds(previous => [...new Set([...previous, id])])
    setNotifications(previous => previous.filter(item => item.id !== id))
  }

  return (
    <div className="notifications-page">
      <header className="notifications-header">
        <div>
          <h1>Notifications 🔔</h1>
          <p>Stay updated with your UNI COIN activities.</p>
        </div>

        <button onClick={markAllRead}>
          Mark all as read
        </button>
      </header>

      <div className="notification-summary">
        <div>
          <h2>{notifications.length}</h2>
          <p>Total Notifications</p>
        </div>

        <div>
          <h2>{unreadCount}</h2>
          <p>Unread Notifications</p>
        </div>
      </div>

      <div className="notifications-list">
        {notifications.length === 0 ? (
          <div className="empty-notifications">
            <span>🔔</span>
            <h3>No notifications</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          notifications.map(item => {
            const unread = !readIds.includes(item.id)

            return (
              <div
                className={`notification-card ${unread ? 'unread' : ''}`}
                key={item.id}
              >
                <div className="notification-icon">
                  {item.icon}
                </div>

                <div className="notification-content">
                  <h3>{item.title}</h3>
                  <p>{item.message}</p>
                  <small>{item.time}</small>
                </div>

                <div className="notification-actions">
                  <span className={`notification-status ${item.type}`}>
                    {item.type === 'success'
                      ? 'Completed'
                      : item.type === 'pending'
                        ? 'Pending'
                        : 'New'}
                  </span>

                  {unread && (
                    <button onClick={() => markRead(item.id)}>
                      Mark read
                    </button>
                  )}

                  <button
                    className="delete-notification"
                    onClick={() => deleteNotification(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Notifications
