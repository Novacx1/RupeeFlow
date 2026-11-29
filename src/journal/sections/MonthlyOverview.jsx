export default function MonthlyOverview() {
  return (
    <aside className="journal-sidebar">
      <div className="journal-sidebar-heading">
        <h1>Journal</h1>
        <div className="month-navigation"><button type="button" aria-label="Previous month">‹</button><span>Nov 2026</span><button type="button" aria-label="Next month">›</button></div>
      </div>
      <div className="eyebrow">DAILY AVERAGE</div>
      <div className="sidebar-average">₹1,842</div>
      <p className="sidebar-total">₹51,576 over 28 days <span>· −6% vs Oct</span></p>

      <section className="spend-by-day mt-8" aria-labelledby="spend-by-day-heading">
        <h2 id="spend-by-day-heading" className="mb-2 text-xs text-muted">Spend by day</h2>
        <div className="heatmap-grid" aria-label="Daily spending heatmap">
          <span className="heat-cell heat-4"/><span className="heat-cell heat-2"/><span className="heat-cell heat-2"/><span className="heat-cell heat-5"/><span className="heat-cell heat-4"/><span className="heat-cell heat-2"/><span className="heat-cell heat-1"/><span className="heat-cell heat-2"/>
          <span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-6"/><span className="heat-cell heat-2"/><span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-5"/><span className="heat-cell heat-2"/>
          <span className="heat-cell heat-2"/><span className="heat-cell heat-1"/><span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-2"/><span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-2"/>
          <span className="heat-cell heat-4"/><span className="heat-cell heat-5"/><span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-5"/><span className="heat-cell heat-6"/><span className="heat-cell heat-3"/><span className="heat-cell heat-2"/>
          <span className="heat-cell heat-1"/><span className="heat-cell heat-1"/><span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-2"/><span className="heat-cell heat-5"/><span className="heat-cell heat-3"/><span className="heat-cell heat-1"/>
          <span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-5"/><span className="heat-cell heat-2"/><span className="heat-cell heat-3"/><span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-3"/>
          <span className="heat-cell heat-5"/><span className="heat-cell heat-2"/><span className="heat-cell heat-4"/><span className="heat-cell heat-1"/><span className="heat-cell heat-3"/><span className="heat-cell heat-2 heat-today"/><span className="heat-cell heat-5"/><span className="heat-cell heat-4"/>
          <span className="heat-cell heat-empty"/><span className="heat-cell heat-empty"/>
        </div>
      </section>

      <div className="category-summary mt-8">
        <div className="category-total-bar" aria-label="Spending totals by category"><i className="category-home"/><i className="category-travel"/><i className="category-food"/><i className="category-other"/></div>
        <div className="category-legend mt-3">
          <div><span className="category-key category-home"/>Home <b>₹19,600</b></div>
          <div><span className="category-key category-travel"/>Travel <b>₹14,440</b></div>
          <div><span className="category-key category-food"/>Food <b>₹11,350</b></div>
          <div><span className="category-key category-other"/>Other <b>₹6,190</b></div>
        </div>
      </div>
    </aside>
  )
}
