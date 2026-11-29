import { Link } from 'react-router'

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span>
}
export default function HeroSection() {
  return (
    <section className="intro" id="home">
      <div className="intro-copy">
        <div className="eyebrow"><span className="live-dot" /> A calmer way to keep track</div>
        <h1>Your money,<br /><em>in perspective.</em></h1>
        <p className="intro-text">A little more clarity in your everyday. See where your money goes, find the patterns, and feel more at home with it all.</p>
        <div className="intro-actions"><Link className="button button-dark" to="/journal">Let's get started <Arrow /></Link><a className="text-link" href="#import">See how it works <Arrow diagonal /></a></div>
        <p className="privacy-note"><span>✳</span> Your data stays yours. Always.</p>
      </div>
      <div className="hero-art" aria-label="Preview of your monthly spending">
        <div className="art-stamp">A clearer<br />relationship<br />with money.</div>
        <div className="preview-paper">
          <div className="preview-top"><span>rupeeflow.</span><span className="avatar">A</span></div>
          <div className="preview-date">NOVEMBER · YOUR MONTH SO FAR</div>
          <div className="preview-label">Total spent</div>
          <div className="preview-number">₹24,850</div>
          <div className="preview-delta">↓ 12% <span>compared to October</span></div>
          <div className="mini-chart" aria-hidden="true">{[29, 47, 34, 65, 51, 39, 72, 46, 58, 36, 64, 44, 77, 54, 92].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
          <div className="preview-foot"><span>01 NOV</span><span>28 NOV</span></div>
          <div className="preview-rule" />
          <div className="preview-transaction"><div className="merchant-mark food">s</div><div><b>Swiggy</b><small>Food & dining</small></div><strong>−₹349</strong></div>
          <div className="preview-transaction"><div className="merchant-mark incoming">↙</div><div><b>Payment received</b><small>Incoming transfer</small></div><strong className="positive">+₹2,000</strong></div>
        </div>
        <div className="art-caption">A SMALL MOMENT OF CLARITY <span>01 / 03</span></div>
      </div>
      <div className="intro-bottom"><span>MADE FOR REAL LIFE, AND REAL SPENDING.</span><a href="#journal">TAKE A LOOK AROUND <span>↓</span></a></div>
    </section>
  )
}
