"use client";

import { Input } from "@/components/ui/Input";
import { PhoneInput } from "@/components/PhoneInput";
import { DatePicker } from "@/components/date-picker";
import { CountrySelect } from "@/components/country-select";
import FormField from "@/components/form-field";
import { PROFILE_FIELDS, type ProfileField } from "../config";
import {
  type Value as PhoneValue,
  type Country,
} from "react-phone-number-input";

interface ProfileFormFieldsProps {
  t: (key: string) => string;
  phoneNumber: PhoneValue | undefined;
  setPhoneNumber: (value: PhoneValue | undefined) => void;
  country: Country | undefined;
  setCountry: (value: Country | undefined) => void;
  birthday: Date | undefined;
  setBirthday: (value: Date | undefined) => void;
}

export function ProfileFormFields({
  t,
  phoneNumber,
  setPhoneNumber,
  country,
  setCountry,
  birthday,
  setBirthday,
}: ProfileFormFieldsProps) {
  const renderField = (field: ProfileField) => {
    switch (field.type) {
      case "phone":
        return (
          <PhoneInput
            value={phoneNumber}
            onChange={setPhoneNumber}
            defaultCountry="US"
            placeholder={field.placeholder}
          />
        );
      case "country":
        return (
          <CountrySelect
            value={country}
            onChange={setCountry}
            placeholder={field.placeholder}
          />
        );
      case "date":
        return (
          <DatePicker
            value={birthday}
            onChange={setBirthday}
            placeholder={field.placeholder}
          />
        );
      default:
        return (
          <Input
            type={field.type}
            placeholder={field.placeholder}
            defaultValue={field.defaultValue}
          />
        );
    }
  };

  return (
    <>
      {PROFILE_FIELDS.map((row, rowIndex) => {
        const isMultiColumn = row.length > 1;
        return (
          <div
            key={rowIndex}
            className={
              isMultiColumn ? "grid grid-cols-1 md:grid-cols-2 gap-4" : ""
            }
          >
            {row.map((field) => (
              <FormField key={field.id} label={t(field.labelKey)}>
                {renderField(field)}
              </FormField>
            ))}
          </div>
        );
      })}
    </>
  );
}
