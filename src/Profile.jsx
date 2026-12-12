
import { useState, useEffect } from 'react'
import './Profile.css'

const defaultProfile = {
  name: '',
  email: '',
  university: 'Azerbaijan State Oil and Industry University',
  department: 'Information Security',
  year: '2nd Year',
  wallet: 'Not connected',
}

function Profile() {
  const currentUser = JSON.parse(
    localStorage.getItem('unic-current-user') || 'null'
  )

  const profileKey = `unic-profile-${currentUser?.email || 'guest'}`

  const [editing, setEditing] = useState(false)

  const [profile, setProfile] = useState(() => {
    const savedProfile = localStorage.getItem(profileKey)

    let saved = {}

    try {
      saved = savedProfile ? JSON.parse(savedProfile) : {}
    } catch {
      saved = {}
    }

    return {
      ...defaultProfile,
      ...saved,
      name: currentUser?.name || defaultProfile.name,
      email: currentUser?.email || defaultProfile.email,
    }
  })

  useEffect(() => {
    localStorage.setItem(profileKey, JSON.stringify(profile))
  }, [profile, profileKey])

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    })
  }

  const handleSave = () => {
    const updatedUser = {
      ...currentUser,
      name: profile.name,
      email: profile.email,
    }

    localStorage.setItem(
      'unic-current-user',
      JSON.stringify(updatedUser)
    )

    localStorage.setItem(profileKey, JSON.stringify(profile))

    setEditing(false)
  }

  return (
    <div className="profile-page">
      <header className="profile-header">
        <div>
          <h1>My Profile 👤</h1>
          <p>Manage your student information and account details.</p>
        </div>

        <button onClick={() => setEditing(!editing)}>
          {editing ? 'Cancel' : '✏️ Edit Profile'}
        </button>
      </header>

      <div className="profile-card">
        <div className="profile-avatar">
          {profile.name.charAt(0).toUpperCase()}
        </div>

        <h2>{profile.name}</h2>
        <p>{profile.email}</p>
        <span className="profile-badge">🎓 UNI COIN Member</span>
      </div>

      <div className="profile-info">
        <div className="profile-info-header">
          <h2>Personal Information</h2>
          {editing && <span>Editing mode</span>}
        </div>

        <div className="profile-grid">
          {[
            { label: 'Full Name', name: 'name' },
            { label: 'University Email', name: 'email', type: 'email' },
            { label: 'University', name: 'university' },
            { label: 'Department', name: 'department' },
            { label: 'Academic Year', name: 'year' },
            { label: 'Wallet Address', name: 'wallet' },
          ].map((field) => (
            <div className="profile-field" key={field.name}>
              <label>{field.label}</label>
              <input
                name={field.name}
                type={field.type || 'text'}
                value={profile[field.name]}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>
          ))}
        </div>

        {editing && (
          <button className="save-profile" onClick={handleSave}>
            Save Changes
          </button>
        )}
      </div>
    </div>
  )
}

export default Profile
