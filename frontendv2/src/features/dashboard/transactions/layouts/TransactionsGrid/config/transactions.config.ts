import type { Transaction } from "../../../shared";

export const MOCK_TRANSACTIONS_DATA: Omit<Transaction, "type" | "category" | "status">[] = [];

/**
 * Transaction type mappings for translations
 */
export const TRANSACTION_TYPE_KEYS: Record<string, string> = {
    "1": "bankTransfer",
    "2": "bankTransfer",
    "3": "recurringPayment",
    "4": "directDeposit",
    "5": "cardPayment",
    "6": "cardPayment",
    "7": "cardPayment",
    "8": "bankTransfer",
    "9": "recurringPayment",
    "10": "cardPayment",
    "11": "bankTransfer",
    "12": "cardPayment",
    "13": "cardPayment",
    "14": "recurringPayment",
    "15": "bankTransfer",
    "16": "cardPayment",
    "17": "cardPayment",
    "18": "bankTransfer",
    "19": "cardPayment",
    "20": "cardPayment",
    "21": "atmWithdrawal",
    "22": "recurringPayment",
    "23": "bankTransfer",
    "24": "billPayment",
    "25": "bankTransfer",
    "26": "cardPayment",
};

/**
 * Transaction category mappings for translations
 */
export const TRANSACTION_CATEGORY_KEYS: Record<string, string> = {
    "1": "transfer",
    "2": "transfer",
    "3": "entertainment",
    "4": "income",
    "5": "shopping",
    "6": "food",
    "7": "transfer",
    "8": "income",
    "9": "entertainment",
    "10": "food",
    "11": "income",
    "12": "education",
    "13": "food",
    "14": "health",
    "15": "income",
    "16": "transport",
    "17": "shopping",
    "18": "income",
    "19": "entertainment",
    "20": "health",
    "21": "transfer",
    "22": "insurance",
    "23": "income",
    "24": "utilities",
    "25": "transfer",
    "26": "shopping",
};

/**
 * Transaction status mappings for translations
 */
export const TRANSACTION_STATUS_KEYS: Record<string, string> = {
    "1": "completed",
    "2": "completed",
    "3": "completed",
    "4": "completed",
    "5": "completed",
    "6": "completed",
    "7": "pending",
    "8": "completed",
    "9": "completed",
    "10": "completed",
    "11": "completed",
    "12": "completed",
    "13": "completed",
    "14": "completed",
    "15": "completed",
    "16": "completed",
    "17": "completed",
    "18": "completed",
    "19": "completed",
    "20": "completed",
    "21": "completed",
    "22": "completed",
    "23": "completed",
    "24": "completed",
    "25": "pending",
    "26": "failed",
};
