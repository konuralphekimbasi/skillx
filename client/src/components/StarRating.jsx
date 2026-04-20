// src/components/StarRating.jsx

/**
 * StarRating
 *
 * Props:
 *   rating – number (e.g. 4.8)
 *   size   – font-size for each star in px (default 12)
 */
export default function StarRating({ rating, size = 12 }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} style={{ fontSize: size }} className={i <= Math.round(rating) ? 'star' : 'star-empty'}>
          ★
        </span>
      ))}
      <span className="rating-num">{rating.toFixed(1)}</span>
    </div>
  );
}
