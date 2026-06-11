export interface TransactionData {
    name: string;
    type: string;
    amount: string;
    isIncoming: boolean;
}

// Sample transaction data
export const transactionsData: TransactionData[] = [
    {
        name: "From Pierre DC",
        type: "bankTransfer",
        amount: "1024.00",
        isIncoming: false,
    },
    {
        name: "From Alessandro VN",
        type: "bankTransfer",
        amount: "954.00",
        isIncoming: true,
    },
    {
        name: "From Alex VVW",
        type: "bankTransfer",
        amount: "2024.00",
        isIncoming: false,
    },
    {
        name: "From Tiago DMF",
        type: "bankTransfer",
        amount: "928.00",
        isIncoming: false,
    },
    {
        name: "From Sofia VL",
        type: "bankTransfer",
        amount: "1024.00",
        isIncoming: true,
    },
];

// Transaction groups configuration
export const transactionGroups = {
    today: {
        labelKey: "Dashboard.today",
        defaultLabel: "Today",
        slice: [0, 3] as [number, number],
    },
    dated: {
        label: "19/09/2024",
        slice: [3, 5] as [number, number],
        hideOnMobile: true,
    },
};
