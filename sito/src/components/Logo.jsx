export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 320 320" aria-hidden="true">
      <polygon points="160,0 298.6,80 298.6,240 160,320 21.4,240 21.4,80" fill="#FFC400" />
      <path d="M160 70 L240 100 L240 165 C240 213 206 246 160 266 C114 246 80 213 80 165 L80 100 Z" fill="#0B1F3A" />
      <path d="M122 168 L150 197 L203 135" fill="none" stroke="#FFC400" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
