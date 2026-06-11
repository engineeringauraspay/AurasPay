"use client";

import { useEffect } from "react";

const getElements = (item: HTMLElement) => {
  const answer = item.querySelector<HTMLElement>(".faq-answer");
  const icon = item.querySelector<HTMLElement>(".toggle-icon");

  if (!answer || !icon) {
    console.warn("FAQ item missing required elements");
    return null;
  }

  return { item, answer, icon };
};

const openItem = (item: HTMLElement, items: HTMLElement[]) => {
  const elements = getElements(item);
  if (!elements) return;

  const { answer, icon } = elements;

  items.forEach((other) => {
    if (other !== item) closeItem(other);
  });

  item.setAttribute("aria-expanded", "true");
  answer.style.maxHeight = `${answer.scrollHeight}px`;
  answer.classList.remove("opacity-0");
  answer.classList.add("opacity-100");
  icon.classList.remove("rotate-0");
  icon.classList.add("rotate-180");
  icon.textContent = "−";
  item.classList.remove("bg-transparent", "gap-0");
  item.classList.add("bg-dark", "gap-2");
};

const closeItem = (item: HTMLElement) => {
  const elements = getElements(item);
  if (!elements) return;

  const { answer, icon } = elements;

  item.setAttribute("aria-expanded", "false");
  answer.style.maxHeight = "0";
  answer.classList.remove("opacity-100");
  answer.classList.add("opacity-0");
  icon.classList.remove("rotate-180");
  icon.classList.add("rotate-0");
  icon.textContent = "+";
  item.classList.remove("bg-dark", "gap-2");
  item.classList.add("bg-transparent", "gap-0");
};

const FaqAccordionClient = () => {
  useEffect(() => {
    const items = Array.from(
      document.querySelectorAll<HTMLElement>(".faq-item-fix"),
    );

    if (!items.length) return;

    // Open first item by default
    openItem(items[0], items);

    const handlers: Array<[
      HTMLElement,
      (e: Event | KeyboardEvent) => void,
      (e: KeyboardEvent) => void,
    ]> = [];

    items.forEach((item) => {
      const clickHandler = (e: Event) => {
        e.preventDefault();
        const isActive = item.getAttribute("aria-expanded") === "true";
        if (isActive) {
          closeItem(item);
        } else {
          openItem(item, items);
        }
      };

      const keyHandler = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          clickHandler(e);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          const idx = items.indexOf(item);
          const next = items[(idx + 1) % items.length];
          next.focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          const idx = items.indexOf(item);
          const prev = items[idx === 0 ? items.length - 1 : idx - 1];
          prev.focus();
        }
      };

      item.addEventListener("click", clickHandler);
      item.addEventListener("keydown", keyHandler);
      handlers.push([item, clickHandler, keyHandler]);
    });

    return () => {
      handlers.forEach(([item, clickHandler, keyHandler]) => {
        item.removeEventListener("click", clickHandler);
        item.removeEventListener("keydown", keyHandler);
      });
    };
  }, []);

  return null;
};

export default FaqAccordionClient;
