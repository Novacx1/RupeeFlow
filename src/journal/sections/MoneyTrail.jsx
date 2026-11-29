export default function MoneyTrail() {
  return (
    <section className="journal-activity" aria-label="Transaction journal">
      <form className="entry-form" aria-label="Add a transaction">
        <label className="amount-field"><span>₹</span><input aria-label="Amount" placeholder="Amount" inputMode="decimal" /></label>
        <input className="description-field" aria-label="What was it for?" placeholder="What was it for?" />
        <label className="category-field"><span className="sr-only">Category</span><select defaultValue="Food"><option>Food</option><option>Home</option><option>Travel</option><option>Other</option></select></label>
        <button className="today-button" type="button">Today</button>
        <button className="add-entry" type="button">Add</button>
      </form>

      <div className="activity-controls">
        <label className="search-field"><span aria-hidden="true">⌕</span><input aria-label="Search entries" placeholder="Search 214 entries" /></label>
        <div className="category-filters" aria-label="Filter transactions by category">
          <button className="filter-chip selected" type="button">All</button>
          <button className="filter-chip" type="button">Food</button>
          <button className="filter-chip" type="button">Home</button>
          <button className="filter-chip" type="button">Travel</button>
          <button className="filter-chip" type="button">Other</button>
        </div>
      </div>

      <div className="transaction-list">
        <section className="transaction-day" aria-label="Transactions for today">
          <div className="day-heading"><span>Today · Sat 28 Nov</span><span>₹1,240</span></div>
          <article className="journal-row"><span className="transaction-dot food-dot"/><h3>Groceries</h3><span className="row-category">Food</span><strong>₹860</strong></article>
          <article className="journal-row"><span className="transaction-dot food-dot"/><h3>Coffee</h3><span className="row-category">Food</span><strong>₹180</strong></article>
          <article className="journal-row"><span className="transaction-dot travel-dot"/><h3>Auto ride</h3><span className="row-category">Travel</span><strong>₹200</strong></article>
        </section>
        <section className="transaction-day" aria-label="Transactions for yesterday">
          <div className="day-heading"><span>Yesterday · Fri 27 Nov</span><span>₹13,800</span></div>
          <article className="journal-row"><span className="transaction-dot travel-dot"/><h3>Flight tickets</h3><span className="row-category">Travel</span><strong>₹12,450</strong></article>
          <article className="journal-row"><span className="transaction-dot food-dot"/><h3>Dinner out</h3><span className="row-category">Food</span><strong>₹1,350</strong></article>
        </section>
        <section className="transaction-day" aria-label="Transactions for Thursday">
          <div className="day-heading"><span>Thu 26 Nov</span><span>₹2,820</span></div>
          <article className="journal-row"><span className="transaction-dot home-dot"/><h3>Electricity bill</h3><span className="row-category">Home</span><strong>₹2,180</strong></article>
          <article className="journal-row"><span className="transaction-dot other-dot"/><h3>Pharmacy</h3><span className="row-category">Other</span><strong>₹640</strong></article>
        </section>
        <section className="transaction-day" aria-label="Transactions for Wednesday">
          <div className="day-heading"><span>Wed 25 Nov</span><span>₹460</span></div>
          <article className="journal-row"><span className="transaction-dot food-dot"/><h3>Lunch</h3><span className="row-category">Food</span><strong>₹460</strong></article>
        </section>
      </div>
    </section>
  )
}
