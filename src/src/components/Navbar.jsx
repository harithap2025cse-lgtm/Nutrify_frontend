
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Leaf, ArrowUpRight } from 'lucide-react'
import { useAuth } from '../context/useAuth'

export default function Navbar({ dark = false }) {
    const [open, setOpen] = useState(false)
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const links = user?.role === 'admin'
        ? [
            ['Dashboard', '/admin'],
            ['Food library', '/admin/foods'],
            ['Add food', '/admin/foods/new'],
            ['Profile', '/profile']
        ]
        : user
            ? [
                ['Dashboard', '/dashboard'],
                ['Explore foods', '/foods'],
                ['My food track', '/track'],
                ['Profile', '/profile']
            ]
            : [
                ['Home', '/'],
                ['Discover', '/#discover'],
                ['Our approach', '/#approach']
            ]

    const signOut = () => {
        logout()
        navigate('/')
    }

    return (
        <header className={`navbar ${dark ? 'navbar-dark' : ''}`}>
            <Link to="/" className="brand">
                <span className="brand-mark">
                    <Leaf size={18} />
                </span>
                nutrify<span className="brand-dot">.</span>
            </Link>

            <button
                className="mobile-menu"
                onClick={() => setOpen(!open)}
                aria-label="Toggle menu"
                aria-expanded={open}
                aria-controls="primary-navigation"
            >
                {open ? <X /> : <Menu />}
            </button>

            <nav
                id="primary-navigation"
                className={open ? 'nav-links nav-open' : 'nav-links'}
            >
                {links.map(([label, href]) => (
                    href.includes('#') ? (
                        <a
                            key={href}
                            href={href}
                            onClick={(e) => {
                                setOpen(false)
                                const id = href.split('#')[1]
                                if (location.pathname === '/') {
                                    e.preventDefault()
                                    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
                                }
                            }}
                        >
                            {label}
                        </a>
                    ) : (
                        <NavLink
                            key={href}
                            to={href}
                            end={href === '/' || href === '/dashboard' || href === '/admin'}
                            onClick={() => setOpen(false)}
                        >
                            {label}
                        </NavLink>
                    )
                ))}

                {user ? (
                    <button className="nav-cta" onClick={signOut}>
                        Sign out <ArrowUpRight size={15} />
                    </button>
                ) : (
                    <>
                        <Link to="/login" className="nav-login">
                            Log in
                        </Link>
                        <Link to="/register" className="nav-cta">
                            Get started <ArrowUpRight size={15} />
                        </Link>
                    </>
                )}
            </nav>
        </header>
    )
}
