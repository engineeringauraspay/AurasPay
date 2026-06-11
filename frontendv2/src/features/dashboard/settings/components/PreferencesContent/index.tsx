"use client";

import { useTranslations } from "next-intl";
import SettingRow from "../SettingRow";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SettingsSection from "@/components/settings-section";
import {
  usePreferencesState,
  type PreferencesState,
  type SelectState,
} from "./hooks";
import { PREFERENCES_SECTIONS, type PreferenceRowConfig } from "./config";

export default function PreferencesContent() {
  const t = useTranslations("Settings");
  const { preferences, selects, togglePreference, setSelectValue } =
    usePreferencesState();

  const renderAction = (row: PreferenceRowConfig) => {
    switch (row.actionType) {
      case "toggle":
        if (row.stateKey) {
          const stateKey = row.stateKey as keyof PreferencesState;
          return (
            <Switch
              checked={preferences[stateKey]}
              onChange={() => togglePreference(stateKey)}
            />
          );
        }
        return null;

      case "select":
        if (row.selectKey && row.selectOptions) {
          const selectKey = row.selectKey as keyof SelectState;
          return (
            <Select
              value={selects[selectKey]}
              onValueChange={(value) => setSelectValue(selectKey, value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {row.selectOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }
        return null;

      case "button":
        return (
          <Button variant="outline" size="sm">
            {t(row.actionLabelKey!)}
          </Button>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {PREFERENCES_SECTIONS.map((section) => {
        const SectionIcon = section.icon;
        return (
          <SettingsSection
            key={section.id}
            title={t(section.titleKey)}
            description={t(section.descriptionKey)}
            icon={<SectionIcon className="w-5 h-5" />}
          >
            {section.rows.map((row) => {
              const RowIcon = row.icon;
              return (
                <SettingRow
                  key={row.id}
                  icon={<RowIcon className="w-5 h-5" />}
                  title={t(row.titleKey)}
                  description={t(row.descriptionKey)}
                  action={renderAction(row)}
                />
              );
            })}
          </SettingsSection>
        );
      })}
    </div>
  );
}
