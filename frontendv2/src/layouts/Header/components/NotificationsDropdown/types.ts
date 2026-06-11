export type NotificationType = "info" | "warning" | "success" | "error";

export interface Notification {
    id: string;
    title: string;
    message: string;
    time: string;
    isRead: boolean;
    type: NotificationType;
}
