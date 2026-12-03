export function FlowingThreads({
  variant = "hero",
}: {
  variant?: "hero" | "night" | "dusk";
}) {
  const color =
    variant === "night" ? "#BA8CEE" : variant === "dusk" ? "#FFFFFF" : "#5C1FD0";
  const gradId = `th-${variant}`;

  return (
    <svg
      viewBox="0 0 1440 820"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id={gradId} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="0.25" stopColor={color} stopOpacity="1" />
          <stop offset="0.75" stopColor={color} stopOpacity="1" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      <g style={{ animation: "bmSway 14s ease-in-out 0s infinite alternate" }}>
        <path
          d="M-115,407 C-24,447 254,679 432,648 C610,617 763,256 950,221 C1138,186 1454,402 1555,438"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeOpacity="0.14"
          strokeWidth="1.326"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-115,416 C-24,457 254,689 432,659 C610,628 763,268 950,234 C1138,200 1454,416 1555,452"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeOpacity="0.08"
          strokeWidth="1.02"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-115,407 C-24,447 254,679 432,648 C610,617 763,256 950,221 C1138,186 1454,402 1555,438"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeOpacity="0.38"
          strokeWidth="1.8"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="0.08 2"
          vectorEffect="non-scaling-stroke"
          style={{ animation: "bmFlow 9s linear 0s infinite" }}
        />
        <g>
          <circle
            cx="950"
            cy="221"
            r="18"
            fill={color}
            fillOpacity="0.06"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: "bmPulse 3.6s ease-out 0s infinite",
            }}
          />
          <circle cx="950" cy="221" r="5.5" fill={color} fillOpacity="0.48" />
        </g>
        <g>
          <circle
            cx="432"
            cy="648"
            r="10"
            fill={color}
            fillOpacity="0.06"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: "bmPulse 3.6s ease-out 1.2s infinite",
            }}
          />
          <circle cx="432" cy="648" r="3" fill={color} fillOpacity="0.45" />
        </g>
      </g>

      <g style={{ animation: "bmSway 18s ease-in-out -4s infinite alternate" }}>
        <path
          d="M-115,403 C-24,436 254,637 432,597 C610,558 763,209 950,166 C1138,123 1454,312 1555,341"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeOpacity="0.09"
          strokeWidth="1.326"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-115,403 C-24,436 254,637 432,597 C610,558 763,209 950,166 C1138,123 1454,312 1555,341"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeOpacity="0.34"
          strokeWidth="1.8"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="0.08 2"
          vectorEffect="non-scaling-stroke"
          style={{ animation: "bmFlow 12s linear -4s infinite" }}
        />
        <g>
          <circle
            cx="432"
            cy="597"
            r="13"
            fill={color}
            fillOpacity="0.06"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: "bmPulse 3.6s ease-out 0.7s infinite",
            }}
          />
          <circle cx="432" cy="597" r="4" fill={color} fillOpacity="0.35" />
        </g>
      </g>
    </svg>
  );
}
