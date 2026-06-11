"use client";

import { IconSearch } from "@tabler/icons-react";
import { Avatar, IconButton } from "@/components/ui";
import { transferAvatars } from "../../../config/smartInvest.config";

/**
 * Avatar row with search button and user avatars
 */
export function AvatarRow() {
  return (
    <div
      className="flex gap-2 sm:gap-3 mb-4 sm:mb-6"
      style={{ flexDirection: "row" as const }}
    >
      {/* Search Button */}
      <IconButton
        icon={<IconSearch size={20} stroke={1.5} />}
        variant="default"
        size="lg"
        rounded="full"
      />

      {/* Avatar Images */}
      {transferAvatars.slice(0, 4).map((avatar, index) => (
        <Avatar key={index} src={avatar} variant="rounded" size="md" />
      ))}
    </div>
  );
}
