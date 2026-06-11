import { IconCircleMinus } from "@tabler/icons";
import React, { useState } from "react";

type FAQItemType = {
  question: string;
  answer: string;
};

export default function FAQItem({ question, answer }: FAQItemType) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="rounded-md border transition-all duration-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-900/80 light:border-slate-200 light:bg-white light:hover:bg-slate-50">
      <div
        className="flex cursor-pointer items-center justify-between gap-10 px-6 py-4 text-base leading-relaxed tracking-wide dark:text-gray-400 light:text-slate-700"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 text-sm sm:text-base">
          {question}
        </div>
        <IconCircleMinus className="shrink-0 dark:text-neutral-600 light:text-slate-400" />
      </div>
      {isOpen && (
        <div className="border-t px-6 py-4 text-xs leading-relaxed tracking-wide sm:text-sm dark:border-neutral-800/80 dark:bg-black/40 dark:text-gray-400 light:border-slate-200 light:bg-slate-50 light:text-slate-700">
          {answer}
        </div>
      )}
    </div>
  );
}
