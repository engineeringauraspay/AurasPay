import {
  IconLink,
  IconHistory,
  IconCopy,
  IconCode,
} from "@tabler/icons-react";
import { ReactNode } from "react";

export interface ActionButtonConfig {
  id: string;
  label: string;
  icon: ReactNode;
}

export const actionButtonIcons: Record<string, (className: string) => ReactNode> = {
  create:  (cls) => <IconLink className={cls} />,
  history: (cls) => <IconHistory className={cls} />,
  copy:    (cls) => <IconCopy className={cls} />,
  api:     (cls) => <IconCode className={cls} />,
};

export const defaultBalance = 0;
