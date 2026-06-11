import { Bell, Mail, Smartphone, MessageSquare, LucideIcon } from "lucide-react";

export interface NotificationRowConfig {
    id: string;
    icon: LucideIcon;
    titleKey: string;
    descriptionKey: string;
    stateKey: "emailAlerts" | "pushNotifications" | "smsAlerts" | "marketingEmails";
}

export const NOTIFICATION_ROWS: NotificationRowConfig[] = [
    {
        id: "emailAlerts",
        icon: Mail,
        titleKey: "emailAlerts",
        descriptionKey: "emailAlertsDesc",
        stateKey: "emailAlerts",
    },
    {
        id: "pushNotifications",
        icon: Smartphone,
        titleKey: "pushNotifications",
        descriptionKey: "pushNotificationsDesc",
        stateKey: "pushNotifications",
    },
    {
        id: "smsAlerts",
        icon: MessageSquare,
        titleKey: "smsAlerts",
        descriptionKey: "smsAlertsDesc",
        stateKey: "smsAlerts",
    },
    {
        id: "marketingEmails",
        icon: Mail,
        titleKey: "marketingEmails",
        descriptionKey: "marketingEmailsDesc",
        stateKey: "marketingEmails",
    },
];

export const NOTIFICATION_SECTION = {
    titleKey: "communicationPreferences",
    descriptionKey: "communicationPreferencesDesc",
    icon: Bell,
};
