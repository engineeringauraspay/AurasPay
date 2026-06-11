import Aurora from "@/components/aurora";

/**
 * Login background component with aurora effect
 */
export function LoginBackground() {
  return (
    <div className="absolute inset-0">
      {/* Grid Pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(var(--color-border-primary) 1px, transparent 1px),
            linear-gradient(90deg, var(--color-border-primary) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      ></div>

      <Aurora
        colorStops={["#521400", "#d54ef0", "#921400"]}
        blend={0.4}
        amplitude={0.2}
        speed={0.3}
      />
    </div>
  );
}
