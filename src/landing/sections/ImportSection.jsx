import { Link } from 'react-router'

function Arrow() {
  return <span aria-hidden="true">→</span>
}

export default function ImportSection() {
  return (
    <section className="import-section section-pad" id="import">
      <div className="import-heading"><div className="eyebrow">03 — BRING IT TOGETHER</div><h2>Start with what<br />you <em>already have.</em></h2><p>Import a bank statement and your money trail begins to take shape. Your file is processed privately and never stored.</p><div className="import-trust"><span>✳</span> Your financial data stays private</div></div>
      <div className="upload-panel"><div className="upload-top"><span>YOUR FIRST IMPORT</span><span>01 / 01</span></div><div className="upload-area"><div className="upload-icon">↑</div><h3>Bring your numbers<br />into focus.</h3><p>Drop a statement here, or choose a file<br />from your computer.</p><Link className="button button-dark" to="/import">Choose a statement <Arrow /></Link><small>CSV or PDF · Up to 10 MB</small></div><div className="upload-bottom"><span><i /> ENCRYPTED IN TRANSIT</span><span>NEVER SOLD OR SHARED</span></div></div>
    </section>
  )
}
