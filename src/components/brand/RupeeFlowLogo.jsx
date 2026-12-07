export default function RupeeFlowLogo({ size = 28, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      style={{ display: 'block', flexShrink: 0 }}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="30" height="30" rx="8.5" fill="var(--forest, #315f46)" />
      <path d="M10.2 9.9H21.8" stroke="var(--paper, #f5f3ed)" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M10.2 14.2H20.2" stroke="var(--paper, #f5f3ed)" strokeWidth="2.1" strokeLinecap="round" />
      <path
        d="M14.2 9.9C18.5 9.9 18.6 18 10.7 18.2C14.3 19.1 15.8 23.1 21.8 22"
        stroke="var(--paper, #f5f3ed)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
