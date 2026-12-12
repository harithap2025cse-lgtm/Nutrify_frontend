
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Flame,
  Beef,
  Wheat,
  Droplets,
  Leaf,
  Sparkles,
  Utensils,
  ChevronRight,
  Salad,
  CalendarDays,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import api from '../services/api'
import { useAuth } from '../context/useAuth'

const today = new Date()
const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-')

const formatNumber = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 1,
  })

export default function Dashboard() {
  const { user } = useAuth()

  const [foods, setFoods] = useState([])
  const [track, setTrack] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const foodRequest = api.get('/api/foods/foods')

        const trackRequest = user?.id
          ? api.get(
              `/api/mytrack/${user.id}/${encodeURIComponent(todayString)}`
            )
          : Promise.resolve({ data: [] })

        const [foodResponse, trackResponse] = await Promise.all([
          foodRequest,
          trackRequest,
        ])

        if (!active) return

        const foodData = Array.isArray(foodResponse.data)
          ? foodResponse.data
          : foodResponse.data?.foods || []

        const trackData = Array.isArray(trackResponse.data)
          ? trackResponse.data
          : trackResponse.data?.tracks || []

        setFoods(foodData)
        setTrack(trackData)
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load your dashboard. Please try again.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [user?.id])

  const foodMap = useMemo(() => {
    return Object.fromEntries(
      foods.map((food) => [String(food._id), food])
    )
  }, [foods])

  const entries = useMemo(() => {
    return track.map((item) => {
      const food =
        typeof item.foodId === 'object' && item.foodId !== null
          ? item.foodId
          : foodMap[String(item.foodId)] || {}

      return {
        ...item,
        food,
        quantity: Number(item.quantity) || 1,
      }
    })
  }, [track, foodMap])

  const totals = useMemo(() => {
    return entries.reduce(
      (result, item) => {
        const quantity = item.quantity
        const food = item.food || {}

        result.calories += Number(food.calories || 0) * quantity
        result.protein += Number(food.protein || 0) * quantity
        result.carbs += Number(food.carbs || 0) * quantity
        result.fat += Number(food.fat || 0) * quantity

        return result
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    )
  }, [entries])

  const featuredFoods = foods.slice(0, 4)

  const firstName = user?.name?.split(' ')[0] || 'there'

  return (
    <div className="app-page dashboard-page">
      <Navbar />

      <main className="dashboard-container">

        {/* PAGE INTRO */}
        <section className="dashboard-topline">
          <div>
            <span className="dashboard-eyebrow">
              <span className="eyebrow-dot" />
              YOUR PERSONAL NUTRITION SPACE
            </span>

            <h1>
              Good things
              <br />
              start <em>with you.</em>
            </h1>

            <p>
              Hey {firstName}, make today a little healthier,
              one meal at a time.
            </p>
          </div>

          <div className="dashboard-date">
            <CalendarDays size={17} />
            <span>
              {today.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        </section>

        {/* MAIN OVERVIEW */}
        <section className="dashboard-overview">

          <div className="dashboard-energy-card">
            <div className="energy-card-top">
              <div>
                <span className="dashboard-card-label">
                  <Flame size={16} />
                  TODAY'S ENERGY
                </span>
                <h2>Your daily<br /><em>snapshot.</em></h2>
              </div>

              <span className="energy-sparkle">
                <Sparkles size={22} />
              </span>
            </div>

            <div className="energy-number">
              <strong>{formatNumber(totals.calories)}</strong>
              <span>kcal</span>
            </div>

            <div className="energy-divider" />

            <div className="energy-footer">
              <span>
                <Utensils size={15} />
                {entries.length} food {entries.length === 1 ? 'entry' : 'entries'} logged
              </span>
              <Link to="/track">
                View food track <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="energy-decoration energy-decoration-one" />
            <div className="energy-decoration energy-decoration-two" />
          </div>

          <div className="dashboard-macros-card">
            <div className="macros-heading">
              <div>
                <span className="dashboard-section-label">NUTRITION BREAKDOWN</span>
                <h3>Your macros<span>.</span></h3>
              </div>

              <div className="macro-icon">
                <Salad size={21} />
              </div>
            </div>

            <p className="macros-description">
              A closer look at the nutrients in your food today.
            </p>

            <div className="macro-row">
              <div className="macro-row-heading">
                <span><Beef size={17} /> Protein</span>
                <strong>{formatNumber(totals.protein)} <small>g</small></strong>
              </div>
              <div className="macro-track">
                <div
                  className="macro-fill protein-fill"
                  style={{ width: `${Math.min(totals.protein, 100)}%` }}
                />
              </div>
            </div>

            <div className="macro-row">
              <div className="macro-row-heading">
                <span><Wheat size={17} /> Carbohydrates</span>
                <strong>{formatNumber(totals.carbs)} <small>g</small></strong>
              </div>
              <div className="macro-track">
                <div
                  className="macro-fill carbs-fill"
                  style={{ width: `${Math.min(totals.carbs, 100)}%` }}
                />
              </div>
            </div>

            <div className="macro-row">
              <div className="macro-row-heading">
                <span><Droplets size={17} /> Fat</span>
                <strong>{formatNumber(totals.fat)} <small>g</small></strong>
              </div>
              <div className="macro-track">
                <div
                  className="macro-fill fat-fill"
                  style={{ width: `${Math.min(totals.fat, 100)}%` }}
                />
              </div>
            </div>

            <Link to="/track" className="macro-details-link">
              Explore nutrition details <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>

        {/* RECENT FOOD ACTIVITY */}
        <section className="dashboard-activity-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-section-label">YOUR FOOD JOURNAL</span>
              <h2>Today's <em>highlights.</em></h2>
            </div>

            <Link to="/track" className="dashboard-view-link">
              View all activity <ArrowUpRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="dashboard-message">
              <span className="dashboard-loader" />
              Preparing your nutrition overview...
            </div>
          ) : error ? (
            <div className="dashboard-message dashboard-error">
              {error}
            </div>
          ) : entries.length === 0 ? (
            <div className="dashboard-empty">
              <div className="empty-food-icon">
                <Utensils size={25} />
              </div>
              <div>
                <h3>Your food journal is waiting.</h3>
                <p>Start by adding something you've eaten today.</p>
              </div>
              <Link to="/foods" className="dashboard-small-button">
                Add your first food <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="dashboard-activity-list">
              {entries.slice(0, 4).map((item, index) => (
                <Link to="/track" className="dashboard-activity-item" key={item._id || index}>
                  <div className="activity-food-image">
                    {item.food?.image ? (
                      <img src={item.food.image} alt={item.food.name} />
                    ) : (
                      <span>🥗</span>
                    )}
                  </div>

                  <div className="activity-food-info">
                    <h3>{item.food?.name || 'Food entry'}</h3>
                    <p>
                      {item.food?.category || 'Food'} · {item.quantity} serving
                      {item.quantity === 1 ? '' : 's'}
                    </p>
                  </div>

                  <div className="activity-calories">
                    <strong>
                      {formatNumber(
                        Number(item.food?.calories || 0) * item.quantity
                      )}
                    </strong>
                    <span>kcal</span>
                  </div>

                  <ChevronRight size={18} className="activity-chevron" />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* FOOD DISCOVERY */}
        <section className="dashboard-discover-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-section-label">A LITTLE INSPIRATION</span>
              <h2>Good food, <em>good mood.</em></h2>
            </div>

            <Link to="/foods" className="dashboard-view-link">
              Explore food library <ArrowUpRight size={16} />
            </Link>
          </div>

          {featuredFoods.length === 0 && !loading ? (
            <div className="dashboard-message">
              No foods are available right now.
            </div>
          ) : (
            <div className="dashboard-food-grid">
              {featuredFoods.map((food) => (
                <Link
                  to="/foods"
                  className="dashboard-food-card"
                  key={food._id}
                >
                  <div className="dashboard-food-image">
                    {food.image ? (
                      <img src={food.image} alt={food.name} />
                    ) : (
                      <span>🥑</span>
                    )}

                    <span className="dashboard-food-category">
                      {food.category}
                    </span>

                    <span className="dashboard-food-arrow">
                      <ArrowUpRight size={17} />
                    </span>
                  </div>

                  <div className="dashboard-food-info">
                    <div>
                      <h3>{food.name}</h3>
                      <p>{food.foodType || 'Food'}</p>
                    </div>

                    <strong>
                      {formatNumber(food.calories)}
                      <small> kcal</small>
                    </strong>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* BOTTOM BANNER */}
        <section className="dashboard-bottom-banner">
          <div className="banner-leaf">
            <Leaf size={28} />
          </div>

          <div>
            <span>SMALL STEPS. BETTER HABITS.</span>
            <h2>Make every meal <em>count.</em></h2>
            <p>Your nutrition journey is built one choice at a time.</p>
          </div>

          <Link to="/foods" className="banner-action">
            Discover foods <ArrowUpRight size={17} />
          </Link>

          <div className="banner-decoration">✳</div>
        </section>

      </main>
    </div>
  )
}
