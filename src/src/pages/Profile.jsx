
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UserRound,
  Mail,
  ShieldCheck,
  LogOut,
  Leaf,
  ArrowLeft,
  CalendarDays,
  Ruler,
  Weight,
  Fingerprint,
  Sparkles,
  Activity,
} from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../context/useAuth'

function Profile() {
  const navigate = useNavigate()
  const { user: tokenUser, logout } = useAuth()
  const [profile, setProfile] = useState(null)

  // The token only holds what existed at login; load the live record.
  useEffect(() => {
    let active = true
    api.get('/api/users/me')
      .then(({ data }) => { if (active) setProfile(data) })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const user = {
    ...tokenUser,
    ...(profile || {}),
    id: profile?._id || tokenUser?.id,
  }

  const displayName = user?.name || user?.fullName || 'Nutrify User'
  const email = user?.email || 'Email not available'
  const role = user?.role || 'User'

  const age = user?.age
  const height = user?.height
  const weight = user?.weight

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const details = [
    {
      label: 'Full name',
      value: displayName,
      icon: UserRound,
    },
    {
      label: 'Email address',
      value: email,
      icon: Mail,
    },
    {
      label: 'Age',
      value: age != null && age !== '' ? `${age} years` : 'Not provided',
      icon: CalendarDays,
    },
    {
      label: 'Height',
      value: height != null && height !== '' ? `${height} cm` : 'Not provided',
      icon: Ruler,
    },
    {
      label: 'Weight',
      value: weight != null && weight !== '' ? `${weight} kg` : 'Not provided',
      icon: Weight,
    },
    {
      label: 'Account type',
      value: role,
      icon: ShieldCheck,
    },
  ]

  return (
    <div className="profile-page">

      <header className="profile-top">
        <button className="profile-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          Back
        </button>

        <span className="profile-brand">
          <span className="profile-brand-icon">
            <Leaf size={19} />
          </span>
          nutrify<span>.</span>
        </span>

        <div className="profile-top-label">
          <Sparkles size={15} />
          MY ACCOUNT
        </div>
      </header>

      <main className="profile-content">

        <section className="profile-heading">
          <div>
            <span className="profile-eyebrow">
              <span />
              YOUR PERSONAL SPACE
            </span>

            <h1>
              A little more
              <br />
              <em>about you.</em>
            </h1>

            <p>
              Your details, your journey, your Nutrify account.
            </p>
          </div>

          <div className="profile-heading-decoration">
            <Leaf size={66} />
          </div>
        </section>

        <section className="profile-layout">

          {/* PROFILE IDENTITY */}
          <aside className="profile-card">

            <div className="profile-card-top">
              <span>YOUR PROFILE</span>
              <span className="profile-status">
                <span />
                ACTIVE
              </span>
            </div>

            <div className="profile-avatar">
              {initials || 'N'}
            </div>

            <h2>{displayName}</h2>
            <p className="profile-email">{email}</p>

            <div className="profile-role">
              <ShieldCheck size={15} />
              {role}
            </div>

            <div className="profile-divider" />

            <div className="profile-identity-note">
              <div>
                <Sparkles size={18} />
              </div>
              <p>
                Your wellness journey is personal.
                Keep making choices that feel good.
              </p>
            </div>

            <button className="profile-logout" onClick={handleLogout}>
              <LogOut size={18} />
              Logout
            </button>
          </aside>

          {/* PERSONAL DETAILS */}
          <section className="profile-details-card">

            <div className="profile-details-heading">
              <div>
                <span>ACCOUNT INFORMATION</span>
                <h2>Personal details<span>.</span></h2>
                <p>Here is the information associated with your account.</p>
              </div>

              <div className="profile-details-icon">
                <Activity size={22} />
              </div>
            </div>

            <div className="profile-details-grid">
              {details.map((item) => {
                const Icon = item.icon

                return (
                  <div className="profile-detail-item" key={item.label}>
                    <div className="profile-detail-icon">
                      <Icon size={19} />
                    </div>

                    <div>
                      <small>{item.label}</small>
                      <p>{item.value}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="profile-account-id">
              <div className="profile-detail-icon">
                <Fingerprint size={19} />
              </div>

              <div>
                <small>Account ID</small>
                <p>{user?.id || 'Not available'}</p>
              </div>
            </div>

            <div className="profile-readonly-note">
              <ShieldCheck size={17} />
              <span>
                These details are displayed from your registered account.
              </span>
            </div>

          </section>
        </section>

        <footer className="profile-footer">
          <span>Eat well. Feel well. Live well.</span>
          <span className="profile-footer-heart">♥</span>
          <span>Made with care at Nutrify.</span>
        </footer>

      </main>
    </div>
  )
}

export default Profile
