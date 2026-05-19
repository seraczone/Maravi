interface LogoProps {
  className?: string;
  variant?: "default" | "light";
}

export function Logo({ className = "", variant = "default" }: LogoProps) {
  const src = variant === "light" ? "/brand/maravi-logo-white.png" : "/brand/maravi-logo.png";

  return (
    <img
      src={src}
      alt="Maravi"
      width={1536}
      height={864}
      loading="eager"
      decoding="async"
      className={`block w-auto object-contain ${className}`}
    />
  );
}
