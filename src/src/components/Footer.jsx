
import { Link } from 'react-router-dom'
import { Leaf, ArrowUpRight } from 'lucide-react'

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-top">
                <Link className="brand" to="/">
                    <span className="brand-mark">
                        <Leaf size={18} />
                    </span>
                    nutrify<span className="brand-dot">.</span>
                </Link>

                <p>
                    Eat with intention.
                    <br />
                    Feel the difference.
                </p>

                <a className="footer-link" href="mailto:hello@nutrify.app">
                    Say hello <ArrowUpRight size={16} />
                </a>
            </div>

            <div className="footer-bottom">
                <span>© 2026 Nutrify. Nourish your everyday.</span>
                <span>Made for a healthier you.</span>
            </div>
        </footer>
    )
}
