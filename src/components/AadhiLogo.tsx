import Image from "next/image";

interface AadhiLogoProps {
  /** 'dark' renders dark navy wordmark for light backgrounds; 'light' renders white wordmark for dark backgrounds */
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { img: "h-12 w-12", title: "text-base", sub: "text-[10px]" },
  md: { img: "h-16 w-16", title: "text-lg", sub: "text-[11px]" },
  lg: { img: "h-20 w-20", title: "text-2xl", sub: "text-xs" },
};

export function AadhiLogo({
  variant = "dark",
  size = "md",
  showWordmark = false,
  showTagline = false,
  className = "",
}: AadhiLogoProps) {
  const s = SIZE_MAP[size];
  const isLightText = variant === "light";

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`relative shrink-0 overflow-hidden rounded-full ${s.img} ${
          isLightText ? "bg-white p-0.5 shadow-sm" : "bg-white"
        }`}
      >
        <Image
          src="/aadhi-logo.jpg"
          alt="Aadhi Promoters Since 2021"
          width={96}
          height={96}
          priority
          className="h-full w-full object-contain"
        />
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`${s.title} font-extrabold tracking-[0.06em] uppercase ${
              isLightText ? "text-white" : "text-[#0F2942]"
            }`}
          >
            AADHI{" "}
            <span className={isLightText ? "text-[#F59E0B]" : "text-[#E58B24]"}>
              PROMOTERS
            </span>
          </span>
          <span
            className={`${s.sub} mt-1 font-bold tracking-[0.22em] uppercase ${
              isLightText ? "text-sky-300" : "text-[#C9342B]"
            }`}
          >
            SINCE 2021
          </span>
          {showTagline && (
            <span
              className={`mt-1 text-[10px] font-medium ${
                isLightText ? "text-slate-300" : "text-slate-500"
              }`}
            >
              Trusted Homes, Villas &amp; Plots
            </span>
          )}
        </div>
      )}
    </div>
  );
}
