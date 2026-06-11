"use client";

import { Camera } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";

interface ProfileHeaderProps {
  profileImage: string | null;
  onChangePhoto: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onImageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  changePhotoLabel: string;
  userName?: string | null;
  userEmail?: string | null;
}

function getInitials(name?: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .slice(0, 2)
    .join("");
}

export function ProfileHeader({
  profileImage,
  onChangePhoto,
  fileInputRef,
  onImageChange,
  changePhotoLabel,
  userName,
  userEmail,
}: ProfileHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
      <div className="relative group">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[#ff0f80] flex items-center justify-center overflow-hidden">
          {profileImage ? (
            <Image
              src={profileImage}
              alt="Profile"
              width={80}
              height={80}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-white text-[28px] font-normal">
              {getInitials(userName)}
            </span>
          )}
        </div>
        <button
          onClick={onChangePhoto}
          className="absolute inset-0 w-20 h-20 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Camera className="w-6 h-6 text-white" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onImageChange}
          className="hidden"
        />
      </div>
      <div className="flex-1">
        <h3 className="text-[var(--color-text-primary)] text-[20px] font-normal">
          {userName || ""}
        </h3>
        <p className="text-[var(--color-text-muted)] text-[14px]">
          {userEmail || ""}
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onChangePhoto}>
        {changePhotoLabel}
      </Button>
    </div>
  );
}
