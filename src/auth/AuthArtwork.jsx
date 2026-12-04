const bars = [34, 58, 44, 72, 51, 63, 39, 78, 56, 68, 48, 88]

export default function AuthArtwork() {
  return (
    <aside className="login-art hidden lg:block" aria-label="Monthly spending preview">
      <span className="login-art-label">YOUR MONEY, IN PERSPECTIVE</span>
      <span className="login-art-count">01 — 03</span>
      <svg className="login-flow" viewBox="0 0 900 520" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-30 280C130 180 220 390 390 300S650 110 930 220" />
        <path d="M-30 325C150 230 230 430 410 345S660 155 930 265" />
        <path d="M-30 370C160 280 260 475 440 390S700 195 930 310" />
        <circle cx="660" cy="180" r="4" /><circle cx="390" cy="300" r="4" />
      </svg>
      <div className="login-glance">
        <div className="login-glance-head"><span>MONTHLY RHYTHM</span><span>NOVEMBER</span></div>
        <div className="login-glance-total">₹24,850 <span>spent</span></div>
        <div className="login-bars" aria-hidden="true">
          {bars.map((height, index) => <i key={index} style={{ '--bar': `${height}%`, '--i': index }} />)}
        </div>
        <div className="login-glance-foot"><span>01 NOV</span><span>28 NOV</span></div>
      </div>
      <div className="login-art-copy"><h2>A calmer way to keep track.</h2><p>A clear view of your everyday spending, without the noise.</p></div>
    </aside>
  )
}
