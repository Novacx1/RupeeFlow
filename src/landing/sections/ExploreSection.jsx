import { Link } from 'react-router'

const categories = [
  { name: 'Food & dining', amount: '₹8,420', share: '34%', width: '72%', color: 'forest' },
  { name: 'Home & bills', amount: '₹6,180', share: '25%', width: '54%', color: 'clay' },
  { name: 'Everyday', amount: '₹4,360', share: '18%', width: '42%', color: 'ink' },
  { name: 'Travel', amount: '₹3,120', share: '13%', width: '31%', color: 'stone' },
]

export default function ExploreSection() {
  return (
    <section className="explore-section section-pad" id="explore">
      <div className="explore-title"><div className="eyebrow">02 — THE BIGGER PICTURE</div><h2>Familiar rhythms.<br /><em>New perspective.</em></h2><p>See your spending take shape over time. No scores, no judgement — just useful context to help things make sense.</p><Link className="text-link" to="#journal">Review your journal <span>↗</span></Link><div className="explore-note"><span>✳</span> Patterns from your actual transactions. Nothing imagined.</div></div>
      <div className="fingerprint"><div className="fingerprint-top"><div><div className="eyebrow">YOUR SPENDING FINGERPRINT</div><h3>November, at a glance</h3></div><span className="quiet-tag">BASED ON 84 TRANSACTIONS</span></div><div className="fingerprint-body"><div className="donut-wrap"><div className="donut"><div className="donut-center"><span>THIS MONTH</span><b>₹24,850</b></div></div><span className="donut-dot dot-one"/><span className="donut-dot dot-two"/><span className="donut-dot dot-three"/></div><div className="category-list">{categories.map((category,index)=><div className="category" key={category.name}><div className="category-top"><span><i className={`category-dot ${category.color}`} />{category.name}</span><span className="category-amount">{category.amount}<small>{category.share}</small></span></div><div className="category-track"><i className={category.color} style={{width:category.width}} /></div>{index===0&&<small className="category-hint">Your usual biggest category, by a little.</small>}</div>)}</div></div><div className="fingerprint-bottom"><span>THE REST <b>₹2,770</b> across 5 categories</span><span>Compared with October <b>↓ 12%</b></span></div></div>
    </section>
  )
}
