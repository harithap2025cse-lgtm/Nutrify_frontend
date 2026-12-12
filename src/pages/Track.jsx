
import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Search,
  Flame,
  Beef,
  Wheat,
  Droplets,
  Clock3,
  History,
  Utensils,
  RotateCcw,
  LoaderCircle,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import api from '../services/api'
import { useAuth } from '../context/useAuth'

const now = new Date()
const today = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
].join('-')

const categories = ['All', 'Fruit', 'Indian Dish', 'Grains']

function getFood(record, foodMap) {
  if (record.foodId && typeof record.foodId === 'object') {
    return record.foodId
  }

  return foodMap.get(String(record.foodId)) || {}
}

function numeric(value) {
  const result = Number.parseFloat(value)
  return Number.isFinite(result) ? result : 0
}

function Track() {
  const { user } = useAuth()

  const [mode, setMode] = useState('today')
  const [selectedDate, setSelectedDate] = useState(today)
  const [records, setRecords] = useState([])
  const [foods, setFoods] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const foodMap = useMemo(() => {
    return new Map(foods.map(food => [String(food._id), food]))
  }, [foods])

  useEffect(() => {
    let active = true

    async function loadData() {
      if (!user?.id) {
        setError('Please log in to view your food track.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const [foodResponse, trackResponse] = await Promise.all([
          api.get('/api/foods/foods'),
          mode === 'history'
            ? api.get(`/api/mytrack/${user.id}`)
            : api.get(`/api/mytrack/${user.id}/${mode === 'today' ? today : selectedDate}`),
        ])

        if (!active) return

        setFoods(Array.isArray(foodResponse.data)
          ? foodResponse.data
          : foodResponse.data?.foods || [])

        setRecords(Array.isArray(trackResponse.data)
          ? trackResponse.data
          : trackResponse.data?.tracks || trackResponse.data?.data || [])
      } catch (err) {
        if (!active) return

        setRecords([])
        setError(
          err.response?.data?.message ||
          'Unable to load your food track. Please try again.'
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [user?.id, mode, selectedDate])

  const entries = useMemo(() => {
    return records.map(record => ({
      ...record,
      food: getFood(record, foodMap),
    }))
  }, [records, foodMap])

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const food = entry.food
      const matchesSearch = (food.name || '')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesCategory =
        category === 'All' || food.category === category

      return matchesSearch && matchesCategory
    })
  }, [entries, search, category])

  const totals = useMemo(() => {
    return filteredEntries.reduce((sum, entry) => {
      const quantity = numeric(entry.quantity) || 1
      const food = entry.food

      sum.calories += numeric(food.calories) * quantity
      sum.protein += numeric(food.protein) * quantity
      sum.carbs += numeric(food.carbs) * quantity
      sum.fat += numeric(food.fat) * quantity

      return sum
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 })
  }, [filteredEntries])

  const pageTitle = mode === 'history'
    ? 'Your food journey.'
    : mode === 'today'
      ? "Today's food story."
      : 'Your daily food story.'

  const pageDescription = mode === 'history'
    ? 'Every meal you have recorded, all in one place.'
    : 'Keep track of what you eat and understand your nutrition.'

  function changeMode(nextMode) {
    setMode(nextMode)
    setSearch('')
    setCategory('All')
  }

  function resetFilters() {
    setSearch('')
    setCategory('All')
  }

  return (
    <div className="track-page app-page">
      <Navbar />

      <main className="track-container">
        <div className="track-heading">
          <div className="track-eyebrow">
            <span>03</span> YOUR FOOD JOURNEY
          </div>

          <h1>{pageTitle}</h1>
          <p>{pageDescription}</p>
        </div>

        <div className="track-mode-tabs">
          <button
            className={mode === 'today' ? 'active' : ''}
            onClick={() => changeMode('today')}
          >
            <Clock3 size={17} /> Today
          </button>

          <button
            className={mode === 'date' ? 'active' : ''}
            onClick={() => changeMode('date')}
          >
            <CalendarDays size={17} /> Choose date
          </button>

          <button
            className={mode === 'history' ? 'active' : ''}
            onClick={() => changeMode('history')}
          >
            <History size={17} /> All history
          </button>
        </div>

        {mode === 'date' && (
          <div className="track-date-picker">
            <CalendarDays size={19} />
            <label htmlFor="track-date">Select a date</label>
            <input
              id="track-date"
              type="date"
              value={selectedDate}
              max={today}
              onChange={event => setSelectedDate(event.target.value)}
            />
          </div>
        )}

        <section className="track-summary">
          <div className="track-summary-heading">
            <div>
              <span className="track-section-label">
                {mode === 'history' ? 'YOUR OVERALL INTAKE' : 'NUTRITION SUMMARY'}
              </span>
              <h2>
                {mode === 'history' ? 'Your recorded nutrition' : 'What you consumed'}
              </h2>
            </div>
            <span className="track-entry-count">
              {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>

          <div className="track-stats-grid">
            <div className="track-stat-card track-calorie-card">
              <span className="track-stat-icon"><Flame size={20} /></span>
              <p>Calories</p>
              <h3>{Math.round(totals.calories).toLocaleString()}</h3>
              <small>kcal</small>
            </div>

            <div className="track-stat-card">
              <span className="track-stat-icon"><Beef size={20} /></span>
              <p>Protein</p>
              <h3>{totals.protein.toFixed(1)}</h3>
              <small>grams</small>
            </div>

            <div className="track-stat-card">
              <span className="track-stat-icon"><Wheat size={20} /></span>
              <p>Carbs</p>
              <h3>{totals.carbs.toFixed(1)}</h3>
              <small>grams</small>
            </div>

            <div className="track-stat-card">
              <span className="track-stat-icon"><Droplets size={20} /></span>
              <p>Fat</p>
              <h3>{totals.fat.toFixed(1)}</h3>
              <small>grams</small>
            </div>
          </div>

          {mode === 'history' && (
            <p className="track-summary-note">
              Totals are calculated across all the food entries currently recorded.
            </p>
          )}
        </section>

        <section className="track-log-section">
          <div className="track-log-heading">
            <div>
              <span className="track-section-label">YOUR RECORDS</span>
              <h2>
                {mode === 'history'
                  ? 'All food entries'
                  : mode === 'today'
                    ? "Today's entries"
                    : 'Selected date entries'}
              </h2>
            </div>
          </div>

          <div className="track-filter-bar">
            <div className="track-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search your food entries..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>

            <select
              value={category}
              onChange={event => setCategory(event.target.value)}
              aria-label="Filter by food category"
            >
              {categories.map(item => (
                <option key={item} value={item}>
                  {item === 'All' ? 'All categories' : item}
                </option>
              ))}
            </select>

            <button className="track-reset-button" onClick={resetFilters}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>

          {loading ? (
            <div className="track-message">
              <LoaderCircle className="track-loader" size={27} />
              <p>Loading your food journey...</p>
            </div>
          ) : error ? (
            <div className="track-message track-error">
              <p>{error}</p>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="track-empty">
              <div className="track-empty-icon">
                <Utensils size={30} />
              </div>
              <h3>
                {entries.length === 0
                  ? 'No food entries yet'
                  : 'No matching food entries'}
              </h3>
              <p>
                {entries.length === 0
                  ? 'Start exploring the food library and add your meals to your track.'
                  : 'Try changing your search or category filter.'}
              </p>
              {entries.length > 0 && (
                <button onClick={resetFilters}>Clear filters</button>
              )}
            </div>
          ) : (
            <div className="track-entry-list">
              {filteredEntries.map((entry, index) => {
                const food = entry.food
                const quantity = numeric(entry.quantity) || 1
                const calories = numeric(food.calories) * quantity

                return (
                  <article
                    className="track-entry-card"
                    key={entry._id || `${food._id}-${index}`}
                  >
                    <div className="track-entry-image">
                      {food.image ? (
                        <img src={food.image} alt={food.name || 'Food'} />
                      ) : (
                        <Utensils size={25} />
                      )}
                    </div>

                    <div className="track-entry-info">
                      <span className="track-entry-category">
                        {food.category || 'Food'}
                      </span>
                      <h3>{food.name || 'Food details unavailable'}</h3>
                      <p>
                        {quantity} {quantity === 1 ? 'serving' : 'servings'}
                        {food.servingSize ? ` · ${food.servingSize}${food.servingUnit || ''} each` : ''}
                      </p>
                      {mode === 'history' && entry.date && (
                        <span className="track-entry-date">
                          <CalendarDays size={13} /> {entry.date}
                        </span>
                      )}
                    </div>

                    <div className="track-entry-nutrition">
                      <strong>{Math.round(calories)} kcal</strong>
                      <span>
                        P { (numeric(food.protein) * quantity).toFixed(1) }g
                        {' · '}
                        C { (numeric(food.carbs) * quantity).toFixed(1) }g
                        {' · '}
                        F { (numeric(food.fat) * quantity).toFixed(1) }g
                      </span>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Track
