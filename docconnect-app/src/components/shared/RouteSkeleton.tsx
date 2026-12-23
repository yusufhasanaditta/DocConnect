/** Placeholder while an app's code loads. Shaped like a screen, so the page
 *  does not jump when the real one arrives. */
const RouteSkeleton = () => (
  <div className="skeleton-screen" role="status" aria-label="Loading">
    <span className="skeleton skeleton--bar" />
    <span className="skeleton skeleton--hero" />
    <span className="skeleton skeleton--line" />
    <span className="skeleton skeleton--card" />
    <span className="skeleton skeleton--card" />
    <span className="skeleton skeleton--card" />
  </div>
);

export default RouteSkeleton;
