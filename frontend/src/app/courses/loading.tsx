export default function CoursesLoading() {
  return (
    <div className="page-content" role="status" aria-label="Loading courses">
      <div className="page-heading">
        <div>
          <span className="eyebrow">COURSE WORKSPACE</span>
          <h1>Course catalogue</h1>
          <p>Loading available courses…</p>
        </div>
      </div>
      <div className="skeleton-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div className="skeleton-card" key={i} />
        ))}
      </div>
    </div>
  );
}
