export interface Transaction {
  id: string;
  name: string;
  type: string;
  amount: number;
  isIncoming: boolean;
  date: string;
  category: string;
  status: string;
}

export interface TransactionsTableProps {
  transactions: Transaction[];
  onTransactionSelect?: (transaction: Transaction) => void;
  isLoading?: boolean;
}

export interface QuickFilter {
  label: string;
  key: string;
  category?: string;
  status?: string;
}
