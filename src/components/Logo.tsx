/** The fork: one line, two stars, then it splits at React. Small-size drawing (brand set A). */
export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g fill="#f2f3f7">
        <path d="M10 61H52V51H10Z" />
        <path d="M55.32 59.74 91.32 27.74 84.68 20.26 48.68 52.26Z" />
        <path d="M48.68 59.74 84.68 91.74 91.32 84.26 55.32 52.26Z" />
        <circle cx="12" cy="56" r="11" />
        <circle cx="88" cy="24" r="11" />
        <circle cx="88" cy="88" r="11" />
      </g>
      <circle cx="52" cy="56" r="15" fill="#8ee6e0" />
    </svg>
  )
}
