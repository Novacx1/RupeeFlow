export default function MoneyTrail() {
  let transactions = [];
  try {
    const saved = JSON.parse(localStorage.getItem('transactions') || '[]');
    transactions = Array.isArray(saved)
      ? saved
      : Object.entries(saved || {}).flatMap(([fileId, fileTransactions]) =>
          Array.isArray(fileTransactions)
            ? fileTransactions.map((transaction) => ({ ...transaction, fileId }))
            : [],
        );
  } catch {
    transactions = [];
  }
  console.log(transactions)
  const finalizedtransaction = transactions.reduce((group, item) => {
    const date = item.date;
    if (!group[date])
    {
      group[date] = [];
    }
    group[date].push(item);
    return group;
  }, {})
  function handledelete(id)
  {
    
  }
  return(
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
        {Object.entries(finalizedtransaction).map(([date, items]) => (
          <section className="transaction-day" key={date}>
            <div className="day-heading">
              <span>{date}</span>
              <span>₹{items.reduce((sum, item) => sum + Number(item.amount), 0)}</span>
            </div>
            {items.map((item) => (
              <article className="journal-row" key={item.id}>
                <span className="transaction-dot food-dot" />
                <h3>{item.description}</h3>
                <span className="row-category">{item.category}</span>
                <strong>₹{item.amount}</strong>
              </article>
            ))}
          </section>
        ))}
      </div>
    </section>
  )
}
