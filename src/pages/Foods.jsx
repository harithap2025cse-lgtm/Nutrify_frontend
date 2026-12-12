
import { useEffect, useMemo, useState } from 'react'
import { Search, ArrowUpRight, X, Flame, Plus, SlidersHorizontal, ArrowDownUp, RotateCcw } from 'lucide-react'
import Navbar from '../components/Navbar'
import api from '../services/api'
import { useAuth } from '../context/useAuth'

const categories = ['All', 'Fruit', 'Indian Dish', 'Grains']
const foodTypes = ['All', 'Vegetarian', 'Non-Vegetarian']

export default function Foods() {
    const { user } = useAuth()

    const [foods, setFoods] = useState([])
    const [query, setQuery] = useState('')
    const [category, setCategory] = useState('All')
    const [foodType, setFoodType] = useState('All')
    const [sort, setSort] = useState('default')
    const [selected, setSelected] = useState(null)
    const [quantity, setQuantity] = useState(1)
    const [message, setMessage] = useState('')
    const [modalError, setModalError] = useState('')
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)

    useEffect(() => {
        const loadFoods = async () => {
            try {
                setFetching(true)
                const response = await api.get('/api/foods/foods')
                const data = Array.isArray(response.data)
                    ? response.data
                    : response.data?.foods || []
                setFoods(data)
            } catch (error) {
                setMessage(error.response?.data?.message || 'Could not load foods.')
            } finally {
                setFetching(false)
            }
        }

        loadFoods()
    }, [])

    useEffect(() => {
        if (!selected) return undefined
        const onKey = e => { if (e.key === 'Escape') setSelected(null) }
        document.addEventListener('keydown', onKey)
        const previous = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.removeEventListener('keydown', onKey)
            document.body.style.overflow = previous
        }
    }, [selected])

    const visibleFoods = useMemo(() => {
        let result = [...foods]

        if (query.trim()) {
            const searchTerm = query.trim().toLowerCase()
            result = result.filter(food => food.name?.toLowerCase().includes(searchTerm))
        }

        if (category !== 'All') {
            result = result.filter(food => food.category === category)
        }

        if (foodType !== 'All') {
            result = result.filter(food => food.foodType === foodType)
        }

        if (sort === 'name-asc') {
            result.sort((a, b) => a.name.localeCompare(b.name))
        } else if (sort === 'calories-asc') {
            result.sort((a, b) => Number(a.calories) - Number(b.calories))
        } else if (sort === 'calories-desc') {
            result.sort((a, b) => Number(b.calories) - Number(a.calories))
        }

        return result
    }, [foods, query, category, foodType, sort])

    const clearFilters = () => {
        setQuery('')
        setCategory('All')
        setFoodType('All')
        setSort('default')
    }

    const add = async () => {
        if (!selected || !Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
            setModalError('Please enter a valid quantity.')
            return
        }

        try {
            setLoading(true)
            setMessage('')
            setModalError('')

            await api.post('/api/addfoodtrack', {
                foodId: selected._id,
                userId: user?.id,
                quantity: Number(quantity)
            })

            setMessage(`${selected.name} added to your food track.`)
            setSelected(null)
        } catch (error) {
            setModalError(error.response?.data?.message || 'Could not add food to your track.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="app-page">
            <Navbar />

            <main className="dashboard-wrap">
                <div className="page-heading">
                    <span className="section-kicker">
                        <span>01</span> THE FOOD LIBRARY
                    </span>
                    <h1>Find your <em>favourites.</em></h1>
                    <p>Explore foods and get to know what's in every serving.</p>
                </div>

                <div className="food-search">
                    <Search size={19} />
                    <input
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Search food by name..."
                    />
                    {query && (
                        <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                            <X size={17} />
                        </button>
                    )}
                    <span>{visibleFoods.length} foods</span>
                </div>

                <section className="food-filter-panel">
                    <div className="filter-panel-heading">
                        <span><SlidersHorizontal size={17} /> Filters</span>
                        <button type="button" onClick={clearFilters}>
                            <RotateCcw size={14} /> Clear all
                        </button>
                    </div>

                    <div className="food-filter-grid">
                        <label>
                            Category
                            <select value={category} onChange={e => setCategory(e.target.value)}>
                                {categories.map(item => (
                                    <option key={item} value={item}>{item}</option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Food type
                            <select value={foodType} onChange={e => setFoodType(e.target.value)}>
                                {foodTypes.map(item => (
                                    <option key={item} value={item}>{item}</option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Sort by
                            <select value={sort} onChange={e => setSort(e.target.value)}>
                                <option value="default">Default order</option>
                                <option value="name-asc">Name: A to Z</option>
                                <option value="calories-asc">Calories: Low to high</option>
                                <option value="calories-desc">Calories: High to low</option>
                            </select>
                        </label>
                    </div>
                </section>

                {message && <p className="inline-message" role="status">{message}</p>}

                <div className="food-results-heading">
                    <span>{visibleFoods.length} RESULTS</span>
                    <span><ArrowDownUp size={14} /> Explore your options</span>
                </div>

                {fetching ? (
                    <div className="empty-state">Loading food library...</div>
                ) : (
                    <div className="food-grid explorer-grid">
                        {visibleFoods.map(food => (
                            <button
                                className="food-card"
                                key={food._id}
                                type="button"
                                onClick={() => {
                                    setSelected(food)
                                    setQuantity(1)
                                    setModalError('')
                                }}
                            >
                                <div className="food-photo">
                                    {food.image
                                        ? <img src={food.image} alt={food.name} />
                                        : <span>🥗</span>
                                    }
                                    <span className="food-tag">{food.category}</span>
                                    <span className="food-arrow">
                                        <ArrowUpRight size={17} />
                                    </span>
                                </div>

                                <div className="food-card-info">
                                    <div>
                                        <h3>{food.name}</h3>
                                        <p>{food.foodType} · {food.servingSize}{food.servingUnit}</p>
                                    </div>
                                    <strong>
                                        <Flame size={14} />
                                        {food.calories} <small>kcal</small>
                                    </strong>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {!fetching && !visibleFoods.length && (
                    <div className="empty-state">
                        No foods match your filters. Try changing your search or clearing filters.
                    </div>
                )}
            </main>

            {selected && (
                <div className="modal-backdrop" onClick={() => setSelected(null)}>
                    <section className="food-modal" onClick={e => e.stopPropagation()}>
                        <button type="button" className="modal-close" onClick={() => setSelected(null)} aria-label="Close">
                            <X />
                        </button>

                        <div className="modal-photo">
                            {selected.image
                                ? <img src={selected.image} alt={selected.name} />
                                : <span>🥗</span>
                            }
                        </div>

                        <div className="modal-content">
                            <span className="section-kicker">
                                <span>{selected.category}</span> · {selected.foodType}
                            </span>

                            <h2>{selected.name}</h2>
                            <p className="serving-label">
                                Nutrition per {selected.servingSize}{selected.servingUnit}
                            </p>

                            <div className="nutrition-grid">
                                {[
                                    ['Calories', selected.calories, 'kcal'],
                                    ['Protein', selected.protein, 'g'],
                                    ['Carbs', selected.carbs, 'g'],
                                    ['Fat', selected.fat, 'g'],
                                    ['Fiber', selected.fiber, 'g'],
                                    ['Sugar', selected.sugar, 'g'],
                                    ['Saturated fat', selected.saturatedFat, 'g'],
                                    ['Cholesterol', selected.cholesterol, 'mg'],
                                    ['Sodium', selected.sodium, 'mg'],
                                    ['Potassium', selected.potassium, 'mg'],
                                    ['Vitamin C', selected.vitaminC, ''],
                                    ['Calcium', selected.calcium, ''],
                                    ['Iron', selected.iron, '']
                                ].map(([label, value, unit]) => (
                                    <div key={label}>
                                        <span>{label}</span>
                                        <b>{value !== undefined && value !== null && value !== '' ? `${value} ${unit}`.trim() : '—'}</b>
                                    </div>
                                ))}
                            </div>

                            <label className="quantity-label">
                                Servings
                                <input
                                    type="number"
                                    min="0.1"
                                    step="0.1"
                                    value={quantity}
                                    onChange={e => setQuantity(e.target.value)}
                                />
                            </label>
                            <p className="serving-label">
                                Nutrition values are shown per {selected.servingSize}{selected.servingUnit} serving.
                            </p>

                            {modalError && <p className="form-error" role="alert">{modalError}</p>}

                            <button
                                type="button"
                                className="button button-dark auth-submit"
                                onClick={add}
                                disabled={loading}
                            >
                                {loading ? 'Adding…' : 'Add to my food track'}
                                <Plus size={17} />
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}
