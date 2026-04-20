// src/components/Toast.jsx
import { useEffect } from 'react';

/**
 * Toast
 *
 * Props:
 *   msg     – string to display
 *   onClose – callback fired after 3 s
 */
export default function Toast({ msg, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="toast">
      <div className="toast-dot" />
      {msg}
    </div>
  );
}
