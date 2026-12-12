
import { useState, useEffect } from 'react'
import './Leaderboard.css'

function Leaderboard() {
  const [students, setStudents] = useState([])

  const loadStudents = () => {
    try {
      const savedTransactions = JSON.parse(
        localStorage.getItem('admin-transactions') || '[]'
      )

      const adminStudents = [
        {
          name: 'Ali Mammadov',
          department: 'Information Security',
          points: 450,
        },
        {
          name: 'Leyla Hasanli',
          department: 'Computer Science',
          points: 720,
        },
        {
          name: 'Murad Aliyev',
          department: 'Information Security',
          points: 300,
        },
      ]

      const updatedStudents = adminStudents.map(student => {
        const earned = savedTransactions
          .filter(item => item.student === student.name)
          .reduce(
            (total, item) => total + Number(item.amount || 0),
            0
          )

        return {
          ...student,
          points: student.points + earned,
        }
      })

      updatedStudents.sort((a, b) => b.points - a.points)

      setStudents(updatedStudents)
    } catch {
      setStudents([])
    }
  }

  useEffect(() => {
    loadStudents()
    window.addEventListener('focus', loadStudents)

    return () => {
      window.removeEventListener('focus', loadStudents)
    }
  }, [])

  const getBadge = rank => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return '⭐'
  }

  return (
    <div className="leaderboard-page">
      <header>
        <h1>🏆 Student Leaderboard</h1>
        <p>Discover the top students in the UNI COIN ecosystem.</p>
      </header>

      <div className="leaderboard-highlight">
        <span>🌟</span>
        <h2>Top Performing Students</h2>
        <p>Achievements, challenges and innovation make the difference.</p>
      </div>

      <div className="leaderboard-list">
        {students.map((student, index) => (
          <div className="leaderboard-item" key={student.name}>
            <strong className="student-rank">
              {getBadge(index + 1)} #{index + 1}
            </strong>

            <div className="leaderboard-student">
              <h3>{student.name}</h3>
              <p>{student.department}</p>
            </div>

            <strong className="student-points">
              {student.points.toLocaleString()} UNIC
            </strong>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Leaderboard
