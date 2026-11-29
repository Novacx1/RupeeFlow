import { Link } from 'react-router'

const transactions = [
  { time: '11:42 AM', name: 'Swiggy', detail: 'Food & dining · UPI', amount: '−₹349', type: 'food', mark: 's' },
  { time: '09:15 AM', name: 'Payment received', detail: 'Incoming transfer · UPI', amount: '+₹2,000', type: 'incoming', mark: '↙' },
  { time: 'YESTERDAY · 6:20 PM', name: 'Blue Tokai', detail: 'Food & dining · UPI', amount: '−₹340', type: 'coffee', mark: 'b' },
  { time: 'YESTERDAY · 10:08 AM', name: 'Metro recharge', detail: 'Travel · HDFC debit', amount: '−₹500', type: 'travel', mark: '↗' },
]

export default function JournalPreviewSection() {
  return (
    <section className="journal-section section-pad" id="journal">
      <div className="section-heading"><div><div className="eyebrow">01 — THE JOURNAL</div><h2>A running note<br />of <em>where it went.</em></h2><p className="section-lede">Everyday transactions, brought together in one clear, chronological view.</p></div><div className="date-controls"><span>NOVEMBER 2026</span></div></div>
      <div className="journal-layout">
        <div className="money-summary"><div className="eyebrow">YOUR MONTH AT A GLANCE</div><div className="summary-number">₹24,850</div><div className="summary-sub">Spent this month <span>↓ 12% from October</span></div><div className="summary-divider" /><div className="summary-mini"><span>INCOME <b>₹58,000</b></span><span>LEFT TO SPEND <b>₹33,150</b></span></div><div className="sparkline" aria-label="Daily spending chart"><div className="sparkline-grid" />{[25,35,29,50,38,32,60,43,51,36,63,46,73,56,82,47,64,41,53,34,67,44,59,31,77,54,70,39,61,48].map((height,index)=><i className={index===27?'highlight':''} key={index} style={{height:`${height}%`}} />)}</div><div className="chart-labels"><span>01 NOV</span><span>15 NOV</span><span>28 NOV</span></div><p className="chart-note">A quieter week than usual. <span>That adds up.</span></p></div>
        <div className="trail"><div className="trail-heading"><div><div className="eyebrow">YOUR MONEY TRAIL</div><p>Friday, 28 November</p></div><button className="filter-button" type="button">All activity</button></div><div className="day-label">TODAY <span>·</span> 3 TRANSACTIONS</div>{transactions.map((item)=><div className="transaction" key={item.name}><div className={`merchant-mark ${item.type}`}>{item.mark}</div><div className="transaction-info"><b>{item.name}</b><small>{item.detail}</small></div><span className="transaction-time">{item.time}</span><strong className={item.type==='incoming'?'positive':''}>{item.amount}</strong></div>)}<Link className="trail-more" to="/import">View all activity <span>→</span></Link></div>
      </div>
    </section>
  )
}
