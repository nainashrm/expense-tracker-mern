export default function Summary({ summary }) {
  return (
    <section className="card">
      <h2>Total spent: ₹{summary.total.toFixed(2)}</h2>
      <div className="chips">
        {summary.byCategory.map((c) => (
          <span key={c.category} className="chip">
            {c.category}: ₹{c.total.toFixed(2)} ({c.count})
          </span>
        ))}
      </div>
    </section>
  );
}
