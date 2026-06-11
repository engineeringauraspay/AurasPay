"use client";

import { WidgetHeader } from "../../../../shared";
import { AvatarRow, TransferDetails, TransferButton } from "./components";

interface FastTransferSectionProps {
  /** Translation function */
  t: (key: string) => string;
}

/**
 * Fast transfer section with avatars and transfer form
 */
export function FastTransferSection({ t }: FastTransferSectionProps) {
  return (
    <div className="hidden sm:block">
      {/* Header */}
      <WidgetHeader
        title={t("Dashboard.fastTransfer") || "Fast transfer"}
        action={{
          type: "link",
          label: `+ ${t("Dashboard.addPeople") || "Add people"}`,
        }}
      />

      {/* Avatar Row */}
      <AvatarRow />

      {/* Transfer Details */}
      <TransferDetails t={t} />

      {/* Transfer Button */}
      <TransferButton t={t} />
    </div>
  );
}
