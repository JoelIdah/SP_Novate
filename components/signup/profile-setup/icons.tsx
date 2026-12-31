export function LocationTargetIcon() {
  return (
    <svg aria-hidden className="h-16 w-16" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" fill="#eef2f8" r="38" />
      <circle cx="40" cy="40" fill="none" r="23" stroke="#62c8d0" strokeWidth="3" />
      <circle cx="40" cy="40" fill="none" r="31" stroke="#4d566f" strokeWidth="2.4" />
      <path d="M40 16V27" stroke="#4d566f" strokeLinecap="round" strokeWidth="3" />
      <path d="M40 53V64" stroke="#4d566f" strokeLinecap="round" strokeWidth="3" />
      <path d="M16 40H27" stroke="#4d566f" strokeLinecap="round" strokeWidth="3" />
      <path d="M53 40H64" stroke="#4d566f" strokeLinecap="round" strokeWidth="3" />
      <path d="M40 28c-6.8 0-12.3 5.5-12.3 12.3 0 9.4 12.3 19.9 12.3 19.9S52.3 49.7 52.3 40.3C52.3 33.5 46.8 28 40 28Zm0 16.8a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z" fill="#ea5a5a" />
    </svg>
  );
}

export function SuccessBadgeIcon() {
  return (
    <svg aria-hidden className="h-24 w-24" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" fill="#eef2f8" r="38" />
      <path
        d="M40 14L46 18L53 17L56 23L63 26L62 33L66 40L62 47L63 54L56 57L53 63L46 62L40 66L34 62L27 63L24 57L17 54L18 47L14 40L18 33L17 26L24 23L27 17L34 18L40 14Z"
        fill="#2f9ec9"
        stroke="#2d3a66"
        strokeWidth="2"
      />
      <path className="setup-success-check" d="M31 41L37 47L49 34" fill="none" stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
    </svg>
  );
}

