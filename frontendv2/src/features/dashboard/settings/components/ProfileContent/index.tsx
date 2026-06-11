"use client";

import { User, CheckCircle, AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import FormField from "@/components/form-field";
import SettingsSection from "@/components/settings-section";
import { ProfileHeader } from "./components";
import { useProfileState } from "./hooks";
import { useRef, useState } from "react";

export default function ProfileContent() {
  const t = useTranslations("Settings");
  const { form, setField, isSaving, saveStatus, errorMsg, handleSave, user } =
    useProfileState();

  // Local avatar state (display only — no backend upload yet)
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setProfileImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8">
      <ProfileHeader
        profileImage={profileImage}
        onChangePhoto={() => fileInputRef.current?.click()}
        fileInputRef={fileInputRef}
        onImageChange={handleImageChange}
        changePhotoLabel={t("changePhoto")}
        userName={user?.name}
        userEmail={user?.email}
      />

      <SettingsSection
        title={t("personalInformation")}
        description={t("personalInformationDesc")}
        icon={<User className="w-5 h-5" />}
      >
        {/* Row 1 — Name + Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label={t("firstName")}>
            <Input
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setField("name")(e.target.value)}
            />
          </FormField>
          <FormField label={t("email")}>
            <Input
              type="email"
              value={user?.email ?? ""}
              disabled
              className="opacity-60 cursor-not-allowed"
            />
          </FormField>
        </div>

        {/* Row 2 — Company + Legal name */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Company Name">
            <Input
              placeholder="Acme Corp"
              value={form.companyName}
              onChange={(e) => setField("companyName")(e.target.value)}
            />
          </FormField>
          <FormField label="Legal / Trade Name">
            <Input
              placeholder="Acme Corporation Ltd."
              value={form.legalTradeName}
              onChange={(e) => setField("legalTradeName")(e.target.value)}
            />
          </FormField>
        </div>

        {/* Row 3 — Registered address */}
        <FormField label="Registered Address">
          <Input
            placeholder="123 Main St, City, Country"
            value={form.registeredAddress}
            onChange={(e) => setField("registeredAddress")(e.target.value)}
          />
        </FormField>

        {/* Row 4 — Mobile + Tax number */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Company Mobile">
            <Input
              type="tel"
              placeholder="+1 555 000 0000"
              value={form.companyMobile}
              onChange={(e) => setField("companyMobile")(e.target.value)}
            />
          </FormField>
          <FormField label="Tax Number">
            <Input
              placeholder="Optional"
              value={form.taxNumber}
              onChange={(e) => setField("taxNumber")(e.target.value)}
            />
          </FormField>
        </div>

        {/* Feedback + Save */}
        <div className="flex items-center justify-between pt-4">
          <div>
            {saveStatus === "success" && (
              <span className="flex items-center gap-1.5 text-[var(--color-success)] text-sm">
                <CheckCircle className="w-4 h-4" />
                Changes saved
              </span>
            )}
            {saveStatus === "error" && (
              <span className="flex items-center gap-1.5 text-[var(--color-error)] text-sm">
                <AlertCircle className="w-4 h-4" />
                {errorMsg}
              </span>
            )}
          </div>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving…" : t("saveChanges")}
          </Button>
        </div>
      </SettingsSection>
    </div>
  );
}
