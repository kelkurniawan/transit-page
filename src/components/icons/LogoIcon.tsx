export default function LogoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 112 112" fill="currentColor" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M6.58 17.85H55.13C44.78 22.83 36.73 30.38 31.53 40.63H.37Z" />
      <path d="M25.94 81.83C29.8 65.08 41.63 50.79 58.75 46.84L45.3 105.74H20.55Z" />
      <path className="logo-arrow" d="M71.8 6.26H81.11C83.5 6.46 85.98 7.07 87.74 8.85L111.65 29.24 87.74 49.84C85.98 51.28 83.5 52.22 81.11 52.22H71.8L79.15 40.63H68.38C53.07 40.75 40.04 47.6 30.7 59.67L31.63 55.12C36.99 32.03 54.71 18.44 78.21 17.85H79.15Z" />
    </svg>
  );
}
