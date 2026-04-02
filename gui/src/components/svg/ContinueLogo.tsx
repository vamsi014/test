/**
 * Branding image lives under the extension `gui/public` folder.
 */
interface ContinueLogoProps {
  height?: number;
  width?: number;
}

export default function ContinueLogo({ height, width }: ContinueLogoProps) {
  // We use the name we just gave the file in the public folder
  const logoName = "sn15-logo.png";

  const src =
    typeof window !== "undefined" && (window as any).vscMediaUrl
      ? `${(window as any).vscMediaUrl}/${logoName}`
      : `/${logoName}`;

  return (
    <img
      src={src}
      style={{
        height: height || 24,
        width: width || "auto",
        objectFit: "contain",
        display: "block",
      }}
      alt="Stickybit Logo"
      // This prevents the whole UI from crashing if the image fails
      onError={(e) => (e.currentTarget.style.display = "none")}
    />
  );
}
