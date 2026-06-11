"use client";

import { Eye, EyeOff } from "lucide-react";
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import { IconButton } from "@/components/ui/icon-button";
import { Label } from "@/components/ui/label";
import type { LoginFormData } from "../hooks";

interface LoginFormFieldsProps {
  register: UseFormRegister<LoginFormData>;
  errors: FieldErrors<LoginFormData>;
  showPassword: boolean;
  togglePasswordVisibility: () => void;
}

export function LoginFormFields({
  register,
  errors,
  showPassword,
  togglePasswordVisibility,
}: LoginFormFieldsProps) {
  const t = useTranslations("Login");

  const fields = [
    {
      id: "email",
      name: "email" as const,
      type: "email",
      label: t("emailLabel"),
      placeholder: t("emailPlaceholder"),
      hasToggle: false,
    },
    {
      id: "password",
      name: "password" as const,
      type: "password",
      label: t("passwordLabel"),
      placeholder: t("passwordPlaceholder"),
      hasToggle: true,
    },
  ];

  return (
    <>
      {fields.map((field) => (
        <div key={field.id}>
          <Label htmlFor={field.id} className="mb-2">
            {field.label}
          </Label>
          <div className={field.hasToggle ? "relative" : ""}>
            <Input
              {...register(field.name)}
              type={field.hasToggle && showPassword ? "text" : field.type}
              id={field.id}
              className={field.hasToggle ? "pr-10" : ""}
              placeholder={field.placeholder}
              state={errors[field.name] ? "error" : "default"}
              errorMessage={errors[field.name]?.message}
            />
            {field.hasToggle && (
              <IconButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={togglePasswordVisibility}
                className="absolute right-2 top-1/2 transform -translate-y-1/2"
                aria-label={
                  showPassword ? t("hidePassword") : t("showPassword")
                }
                icon={
                  showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )
                }
              />
            )}
          </div>
        </div>
      ))}
    </>
  );
}
