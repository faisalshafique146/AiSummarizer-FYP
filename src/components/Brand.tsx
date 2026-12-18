function Brand() {
  return (
    <span className="brand">
      <svg className="brand-mark" aria-hidden="true" viewBox="0 0 28 28" fill="none">
        <rect x="1" y="1" width="26" height="26" rx="4" fill="currentColor" />
        <path d="M8 8h12M8 14h9M8 20h5" stroke="var(--brand-mark-ink, #17171b)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      HiSumz<span className="brand-period">.</span>
    </span>
  );
}

export default Brand;
