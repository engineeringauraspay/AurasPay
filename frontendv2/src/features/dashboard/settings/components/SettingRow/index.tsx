interface SettingRowProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export default function SettingRow({
  icon,
  title,
  description,
  action,
}: SettingRowProps) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-[var(--color-border-primary)]/30 last:border-0">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-[var(--color-bg-tertiary)]/30 text-[var(--color-text-muted)]">
          {icon}
        </div>
        <div>
          <h4 className="text-[var(--color-text-secondary)] text-[14px] font-normal">
            {title}
          </h4>
          <p className="text-[var(--color-text-muted)] text-[12px]">
            {description}
          </p>
        </div>
      </div>
      {action}
    </div>
  );
}

export type { SettingRowProps };
