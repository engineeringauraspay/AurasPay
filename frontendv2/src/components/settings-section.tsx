import React from "react";
import { cn } from "@/lib/utils";

interface SettingsSectionProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  description,
  icon,
  children,
  className,
}) => {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className="text-[var(--color-text-muted)]">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-[16px] font-medium text-[var(--color-text-primary)]">
            {title}
          </h3>
          {description && (
            <p className="text-[12px] text-[var(--color-text-muted)] mt-1">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="space-y-4 ps-8">
        {children}
      </div>
    </div>
  );
};

export default SettingsSection;
