import { IconBrandGoogle } from "@tabler/icons-react";
import { ComponentType } from "react";

export interface SocialProvider {
    id: string;
    name: string;
    icon: ComponentType<{ className?: string }>;
    iconClassName: string;
}

export const SOCIAL_PROVIDERS: SocialProvider[] = [
    {
        id: "google",
        name: "Google",
        icon: IconBrandGoogle,
        iconClassName: "text-[var(--color-google)]",
    },
];
