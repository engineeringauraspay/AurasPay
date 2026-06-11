"use client";

import { AccountHeader, BalanceDisplay, ActionButtons } from "./components";
import { useAccountBalance } from "./hooks";

export default function AccountInfo() {
  const { balance } = useAccountBalance();

  return (
    <div className="flex-1 flex flex-col w-full lg:w-auto lg:min-w-[280px]">
      <AccountHeader />
      <BalanceDisplay balance={balance} />
      <ActionButtons />
    </div>
  );
}
