import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, Activity, Apple, Sparkles, Leaf, HeartPulse, MoveUpRight } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const benefits = [
  { icon: Apple, no: '01', title: 'Know what’s on your plate', text: 'Explore a growing food library with clear nutritional details, from everyday ingredients to familiar favourites.' },
  { icon: Activity, no: '02', title: 'Build a picture of your day', text: 'Track the foods you eat and see the nutritional values add up, one meal at a time.' },
  { icon: HeartPulse, no: '03', title: 'Make mindful choices', text: 'Use simple, useful information to understand your habits and make choices that feel right for you.' },
]

export default function Landing() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  return <main className="landing">
    <section className="landing-hero">
      <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
      <Navbar />
      <div className="hero-content">
        <div className="eyebrow hero-eyebrow"><span className="pulse-dot" /> A little more mindful. A lot more you.</div>
        <h1>Make every<br /><span>bite</span> count<span className="hero-period">.</span></h1>
        <p className="hero-copy">A clearer way to understand what you eat.<br />Discover food, track your nutrition, and feel good about the little choices.</p>
        <div className="hero-actions"><Link to="/register" className="button button-dark">Start your journey <ArrowUpRight size={17} /></Link><a href="#discover" className="text-link">Explore Nutrify <ArrowDown size={15} /></a></div>
      </div>
      <div className="hero-orbit orbit-a" /><div className="hero-orbit orbit-b" />
      <div className="float-chip chip-cal"><span className="chip-icon"><Activity size={16} /></span><span><b>Daily balance</b><small>One step at a time</small></span><span className="chip-spark">↗</span></div>
      <div className="float-chip chip-food"><span className="food-emoji">🥑</span><span><b>Fresh choices</b><small>Feel-good food</small></span></div>
      <div className="hero-bottom"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /><span>01 / 04</span></div>
    </section>

    <section className="intro-section" id="discover"><div className="section-kicker"><span>01</span> THE NUTRIFY WAY</div><div className="intro-grid"><h2>Healthy habits<br />start with <em>awareness.</em></h2><div className="intro-copy"><p>Nutrition shouldn’t feel complicated. Nutrify brings food discovery and daily tracking together in one thoughtful space—so you can learn about your food and your habits without the noise.</p><Link to="/register" className="round-link">Find your rhythm <ArrowUpRight size={18} /></Link></div></div><div className="intro-marquee"><span>GOOD FOOD. GOOD MOOD. GOOD TO KNOW.</span><span>✳</span><span>GOOD FOOD. GOOD MOOD. GOOD TO KNOW.</span></div></section>

    <section className="features-section" id="approach"><div className="section-kicker light-kicker"><span>02</span> WHAT YOU CAN DO</div><div className="features-heading"><h2>A healthier routine,<br /><em>made simpler.</em></h2><p>Small steps become meaningful when you can see them. Here’s how Nutrify helps you get started.</p></div><div className="feature-grid">{benefits.map(({ icon: Icon, no, title, text }) => <article className="feature-card" key={no}><div className="feature-card-head"><span>{no} / 03</span><span className="feature-icon"><Icon size={20} /></span></div><div className="feature-illustration"><div className="feature-ring ring-one" /><div className="feature-ring ring-two" /><Icon size={42} /><Sparkles className="feature-spark" size={17} /></div><h3>{title}</h3><p>{text}</p><span className="feature-line" /></article>)}</div></section>

    <section className="mission-section"><div className="mission-orb"><Leaf size={42} /></div><div className="section-kicker"><span>03</span> OUR MISSION</div><h2>Not a perfect diet.<br /><em>A better relationship</em><br />with food.</h2><p>We believe knowing more should feel empowering, not overwhelming. Start where you are, stay curious, and let progress happen naturally.</p><Link to="/register" className="button button-green">Make room for better <MoveUpRight size={17} /></Link></section>

    <section className="closing-cta"><div className="cta-glow" /><span className="cta-label">YOUR NEXT CHAPTER STARTS HERE</span><h2>Feel good about<br /><span>what’s next.</span></h2><p>Make space for mindful choices, every day.</p><Link to="/register" className="button button-light">Get started with Nutrify <ArrowUpRight size={17} /></Link><div className="cta-star star-a">✳</div><div className="cta-star star-b">✳</div></section>
    <Footer />
  </main>
}
