const palettes = {
  Green: { leaf: "#5b9b68", light: "#b9dcb5", bloom: "#f4a8bd" },
  Red: { leaf: "#578a62", light: "#b7d4ae", bloom: "#e85e68" },
  Pink: { leaf: "#668f68", light: "#c5dfb9", bloom: "#f3a5bd" },
  Yellow: { leaf: "#5f9568", light: "#c6dfa7", bloom: "#f4c84f" },
  White: { leaf: "#578d68", light: "#bed9b9", bloom: "#fffdf7" },
  Purple: { leaf: "#638c63", light: "#c2d8af", bloom: "#a889d1" },
};

export default function PlantIllustration({ color = "Green", flowering = false, large = false }) {
  const palette = palettes[color] || palettes.Green;

  return (
    <svg
      aria-hidden="true"
      className={large ? "h-72 w-72 max-w-full" : "h-48 w-48"}
      viewBox="0 0 240 240"
      fill="none"
    >
      <ellipse cx="120" cy="210" rx="60" ry="12" fill="#b5c9ad" opacity=".35" />
      <path d="M92 142h56l-8 55c-.8 5-4.9 8-10 8h-20c-5.1 0-9.2-3-10-8l-8-55Z" fill="#e99b86" />
      <path d="M89 140c0-4 3-7 7-7h48c4 0 7 3 7 7v9H89v-9Z" fill="#f3b4a1" />
      <path d="M110 174h20M112 185h16" stroke="#fff1df" strokeWidth="4" strokeLinecap="round" opacity=".8" />
      <path d="M120 139c-2-36 1-66 1-97" stroke="#4c8056" strokeWidth="7" strokeLinecap="round" />
      <path d="M119 107c-31 0-49-14-50-40 28-2 48 10 50 40Z" fill={palette.leaf} />
      <path d="M123 89c1-26 16-43 43-48 3 27-12 44-43 48Z" fill={palette.light} />
      <path d="M120 123c-28 1-43-10-47-33 25-4 42 7 47 33Z" fill={palette.light} />
      <path d="M123 117c5-23 20-34 45-31-2 23-17 34-45 31Z" fill={palette.leaf} />
      <path d="M72 69c13 11 28 22 46 32M164 48c-12 14-24 25-39 34M78 91c15 8 27 17 38 26M166 88c-17 7-29 17-42 26" stroke="#f4fbef" strokeWidth="2.5" strokeLinecap="round" opacity=".62" />
      {flowering && (
        <g transform="translate(121 43)">
          <path d="M0-15c-10-15-23-5-14 5-16-3-19 11-2 14-8 13 3 21 13 8 9 13 21 5 13-8 16-3 13-17-2-14 9-10-5-20-8-5Z" fill={palette.bloom} stroke="#fff" strokeWidth="2" />
          <circle r="6" fill="#f4c84f" />
        </g>
      )}
    </svg>
  );
}
