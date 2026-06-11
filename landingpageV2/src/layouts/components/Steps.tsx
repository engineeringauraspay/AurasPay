"use client";

import ImageFallback from '@/layouts/helpers/ImageFallback';
import { markdownify } from '@/lib/utils/textConverter';
import { TSteps } from '@/types';
import { useEffect, useRef } from 'react';
import SkewBadge from './SkewBadge';

const Steps = ({ steps }: { steps: TSteps['frontmatter']["steps"] }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const toggleFaqItem = (item: HTMLElement) => {
      const answer = item.querySelector(".faq-answer-v1") as HTMLElement;

      if (item.classList.contains("open")) {
        // Close item
        item.classList.remove("open");
        if (answer) {
          answer.style.maxHeight = "0px";
        }
      } else {
        // Close all other items first
        const allItems = container.querySelectorAll(".faq-item-v1");
        allItems.forEach((otherItem) => {
          if (otherItem !== item) {
            otherItem.classList.remove("open");
            const otherAnswer = otherItem.querySelector(
              ".faq-answer-v1"
            ) as HTMLElement;
            if (otherAnswer) {
              otherAnswer.style.maxHeight = "0px";
            }
          }
        });

        // Open current item
        item.classList.add("open");
        if (answer) {
          answer.style.maxHeight = answer.scrollHeight + "px";
        }
      }
    };

    // Attach click listeners to all items
    const faqItems = container.querySelectorAll(".faq-item-v1");
    const handlers = new Map<HTMLElement, () => void>();

    faqItems.forEach((item) => {
      const clickableArea = item.querySelector(".faq-item-v1 > div") as HTMLElement;
      const handler = () => toggleFaqItem(item as HTMLElement);

      if (clickableArea) {
        clickableArea.addEventListener("click", handler);
        handlers.set(item as HTMLElement, handler);
      }
    });

    return () => {
      // Cleanup listeners properly
      handlers.forEach((handler, item) => {
        const clickableArea = item.querySelector(".faq-item-v1 > div");
        if (clickableArea) {
          clickableArea.removeEventListener("click", handler);
        }
      });
    };
  }, []);

  return (
    <div ref={containerRef} className="flex flex-col gap-15">
      {
        steps?.map((step, i) => (
          <article
            key={i}
            role="button"
            data-aos="fade-up-sm"
            data-aos-duration="1000"
            className="faq-item-v1 border-b border-border transition-all duration-500 group space-y-15"
          >
            {/* Question */}
            <div className="flex flex-col gap-6 md:gap-0 md:flex-row items-center justify-between md:gap-x-4 cursor-pointer">
              <div className="flex flex-col gap-4 w-full lg:max-w-[1050px] items-center md:items-start">
                <SkewBadge
                  text={step.badge}
                  bgColor={`${i % 4 === 0 ? "bg-primary" : i % 4 === 1 ? "bg-secondary" : i % 4 === 2 ? "bg-tertiary" : "bg-quinary"}`}
                  textColor="text-text-dark"
                  rotate={i % 2 === 0 ? "-rotate-4" : "rotate-4"}
                  isLarge
                />
                <div className="flex flex-col md:flex-row justify-between items-center w-full">
                  <h4
                    className="flex-1 min-w-[308px] max-w-[445px] text-center md:text-left tracking-normal"
                    dangerouslySetInnerHTML={markdownify(step.title)}
                  />
                  <p
                    className="flex-1 min-w-[308px] max-w-[534px] text-center md:text-left"
                    dangerouslySetInnerHTML={markdownify(step.content)}
                  />
                </div>
              </div>
              {/* Arrow Icon Button */}
              <button
                className="flex items-center justify-center bg-dark border border-border text-text-light w-12 h-12 md:w-16 md:h-16 rounded-full -rotate-180 group-[.open]:rotate-0 group-[.open]:bg-text-light group-[.open]:text-text-dark transform transition-all duration-700 ease-in-out hover:scale-105"
                aria-hidden="true"
                data-dynamic-icon="true"
              >
                <svg
                  className="w-5 h-5 md:w-6 md:h-6"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="5 12 12 5 19 12" />
                </svg>
              </button>
            </div>

            {/* Answer/Image */}
            <div className="faq-answer-v1 overflow-hidden max-h-0 group-[.open]:max-h-[500px] group-[.open]:rounded-3xl w-full transition-all duration-900 ease-in-out relative cursor-pointer">
              <ImageFallback
                className="w-full h-[558px] md:h-[500px] rounded-xl transition-all duration-700 ease-in-out"
                src={step.image}
                alt={step.title}
                height={558}
                width={1300}
              />
            </div>
          </article>
        ))
      }
    </div>
  )
}

export default Steps
