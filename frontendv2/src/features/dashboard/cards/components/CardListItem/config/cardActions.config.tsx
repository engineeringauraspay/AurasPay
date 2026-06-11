/**
 * Card Actions Configuration
 * Mock data structure matching API response
 */

export interface CardActionItem {
  id: string;
  actionType: "lock" | "unlock" | "settings" | "report" | "delete";
  variant?: "default" | "danger";
}

/**
 * Mock card actions data - Replace with API response
 */
export const MOCK_CARD_ACTIONS: CardActionItem[] = [
  {
    id: "lock",
    actionType: "lock",
  },
  {
    id: "settings",
    actionType: "settings",
  },
  {
    id: "report",
    actionType: "report",
  },
  {
    id: "delete",
    actionType: "delete",
    variant: "danger",
  },
];

export const MOCK_CARDS_DATA: never[] = [];
