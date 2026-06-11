import classNames from "classnames";
import React from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
};

export default function H2({ children, className }: Props) {
  return (
    <h2
      className={classNames(
        "block w-full font-bold dark:bg-gradient-to-b dark:from-white dark:to-gray-400 dark:bg-clip-text dark:text-transparent light:text-slate-900",

        className ? className : "text-3xl sm:text-4xl"
      )}
    >
      {children}
    </h2>
  );
}
