type BrandMarkProps = {
  variant?: "dark" | "light";
  iconOnly?: boolean;
  iconSize?: number;
  wordmarkSize?: number;
  className?: string;
};

export default function BrandMark({
  variant = "dark",
  iconOnly = false,
  iconSize = 36,
  wordmarkSize = 17,
  className = "",
}: BrandMarkProps) {
  const isDark = variant === "dark";
  const textColor = isDark ? "#FAFAFB" : "#0F172A";

  return (
    <div
      className={`inline-flex items-center gap-2.5 ${className}`}
      style={{ display: "flex", alignItems: "center", gap: "10px", color: textColor }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        role={iconOnly ? "img" : undefined}
        aria-label={iconOnly ? "clinIQ geometric brand mark" : undefined}
        aria-hidden={iconOnly ? undefined : true}
        style={{ display: "block", flexShrink: 0 }}
      >
        <polygon points="24,2 37,8 29,15 24,11" fill="#6366F1" />
        <polygon points="24,2 24,11 19,15 11,8" fill="#818CF8" />
        <polygon points="37,8 45,20 35,22 29,15" fill="#4F46E5" />
        <polygon points="11,8 19,15 13,22 3,20" fill={isDark ? "#E2E8F0" : "#1E293B"} />
        <polygon points="45,20 43,34 33,30 35,22" fill="#3730A3" />
        <polygon points="3,20 13,22 15,30 5,34" fill={isDark ? "#94A3B8" : "#334155"} />
        <polygon points="43,34 32,45 27,36 33,30" fill="#1E1B4B" />
        <polygon points="5,34 15,30 21,36 16,45" fill={isDark ? "#64748B" : "#0F172A"} />
        <polygon points="32,45 24,46 24,38 27,36" fill="#312E81" />
        <polygon points="16,45 21,36 24,38 24,46" fill="#4338CA" />
        <polygon points="24,11 29,15 24,24 19,15" fill="#CFFAFE" />
        <polygon points="29,15 35,22 24,24" fill="#22D3EE" />
        <polygon points="19,15 24,24 13,22" fill="#67E8F9" />
        <polygon points="35,22 33,30 24,24" fill="#06B6D4" />
        <polygon points="13,22 24,24 15,30" fill="#0891B2" />
        <polygon points="33,30 27,36 24,24" fill="#0E7490" />
        <polygon points="15,30 24,24 21,36" fill="#155E75" />
        <polygon points="27,36 24,38 21,36 24,24" fill="#164E63" />
        <path
          d="M11,8 24,11 37,8 M3,20 13,22 19,15 24,24 29,15 35,22 45,20 M5,34 15,30 24,24 33,30 43,34 M16,45 21,36 24,24 27,36 32,45 M24,2 24,46"
          fill="none"
          stroke={isDark ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.18)"}
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </svg>
      {!iconOnly && (
        <span
          style={{
            display: "flex",
            alignItems: "baseline",
            color: textColor,
            fontFamily: "Inter, Arial, sans-serif",
            fontSize: `${wordmarkSize}px`,
            lineHeight: 1,
          }}
        >
          <span className="font-normal" style={{ fontWeight: 400 }}>clin</span>
          <span className="font-semibold tracking-[-0.03em]" style={{ fontWeight: 600, letterSpacing: "-0.03em" }}>IQ</span>
        </span>
      )}
    </div>
  );
}
