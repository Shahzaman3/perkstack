export default function Loading() {
  return (
    <div className="wrap" aria-busy="true" aria-label="Loading perks">
      <div className="hero-inner placeholder">
        <div>
          {[74, 88, 58, 80, 72, 90].map((width, i) => (
            <div key={i} style={{ width: width + "%" }} />
          ))}
        </div>
        <div className="art" />
      </div>
      <div className="featgrid">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    </div>
  );
}
