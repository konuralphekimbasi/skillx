// src/components/Avatar.jsx

/**
 * Avatar
 *
 * Props:
 *   user  – object with `initials` (string) and `color` ('purple'|'green'|'amber'|'coral')
 *   size  – pixel size for width/height (default 36)
 */
export default function Avatar({ user, size = 36 }) {
  return (
    <div
      className={`avatar avatar-${user.color}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {user.initials}
    </div>
  );
}
