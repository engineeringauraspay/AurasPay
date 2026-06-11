"use client";

import ImageFallback from '@/layouts/helpers/ImageFallback';
import { markdownify } from '@/lib/utils/textConverter';
import { TServices } from '@/types';
import { useEffect, useRef } from 'react';
import ArrowButton from './ArrowButton';

type Props = {
  service: TServices["frontmatter"]["services"][number];
  index: number;
  onCardHover?: (index: number) => void;
}

const EXPANDED_FLEXES = [
  "md:flex-[0_0_400px]",
  "md:flex-[0_0_353.4px]",
  "md:flex-[0_0_359.4px]",
  "md:flex-[0_0_353.58px]",
];

const DEFAULT_FLEX = "md:flex-[1_1_285px]";
const EXPANDED_HEIGHT = "md:h-[620px]";

const ServiceCard = ({ service, index, onCardHover }: Props) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const tagButtonsRef = useRef<HTMLUListElement>(null);

  // Initialize card expand/collapse behavior
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    // Initialize first card as expanded
    if (index === 0) {
      card.classList.add(EXPANDED_FLEXES[0], EXPANDED_HEIGHT);
      card.classList.remove(DEFAULT_FLEX);
    } else {
      card.classList.add(DEFAULT_FLEX, EXPANDED_HEIGHT);
    }

    const handleMouseEnter = () => {
      if (window.innerWidth >= 768) {
        // Notify parent to reset all cards
        onCardHover?.(index);

        // Reset all other cards to default
        const allCards = document.querySelectorAll("[data-card]");
        allCards.forEach((c) => {
          c.classList.remove(...EXPANDED_FLEXES);
          c.classList.remove("active");
          c.classList.add(DEFAULT_FLEX, EXPANDED_HEIGHT);
        });

        // Expand current card
        card.classList.remove(DEFAULT_FLEX);
        card.classList.add(EXPANDED_FLEXES[index], "active", EXPANDED_HEIGHT);
      }
    };

    const handleMouseLeave = () => {
      if (window.innerWidth >= 768) {
        // Shrink back to default on mouse leave
        card.classList.remove(...EXPANDED_FLEXES);
        card.classList.remove("active");
        card.classList.add(DEFAULT_FLEX, EXPANDED_HEIGHT);
      }
    };

    const handleClick = () => {
      if (window.innerWidth < 768) {
        card.classList.toggle("h-[353px]");
        card.classList.toggle("h-[285px]");
      }
    };

    card.addEventListener("mouseenter", handleMouseEnter);
    card.addEventListener("mouseleave", handleMouseLeave);
    card.addEventListener("click", handleClick);

    return () => {
      card.removeEventListener("mouseenter", handleMouseEnter);
      card.removeEventListener("mouseleave", handleMouseLeave);
      card.removeEventListener("click", handleClick);
    };
  }, [index, onCardHover]);

  return (
    <div
      ref={cardRef}
      className="group relative rounded-4xl md:rounded-[40px] overflow-hidden shrink transition-all duration-700 ease-in-out bg-white w-full hover:h-[400px] h-[280px] md:h-[178px] md:hover:h-[400px] md:flex-[1_1_285px] lg:h-[650px] lg:hover:h-[650px]"
      data-card
    >
      <ImageFallback
        src={service.image}
        alt={service.title}
        className="w-full h-full object-cover"
        height={700}
        width={700}
      />
      <div className="absolute inset-x-0 top-0 h-full lg:h-[650px] px-6 py-8 text-text-dark duration-700 flex flex-col justify-between">
        <div className="flex justify-between items-center">
          <ul
            ref={tagButtonsRef}
            className="flex flex-wrap gap-2 md:opacity-0 md:translate-x-36 transition-all duration-700 group-hover:opacity-100 group-hover:translate-x-0 group-[.active]:opacity-100 group-[.active]:translate-x-0"
          >
            {service.categories?.map((category, idx) => (
              <li key={idx} className="py-1 px-4 rounded-full bg-white text-sm font-medium">
                {category}
              </li>
            ))}
          </ul>
          {service.arrow_button.enable && (
            <ArrowButton link={service.arrow_button.link} />
          )}
        </div>

        <div
          className="absolute left-0 md:bottom-0 w-full h-full md:h-32 lg:h-[250px] bg-linear-to-t from-white via-white/70 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-2">
          <h4
            className="font-semibold text-text-dark"
            dangerouslySetInnerHTML={markdownify(service.title)}
          />
          <p
            className="text-text-dark/50"
            dangerouslySetInnerHTML={markdownify(service.content)}
          />
        </div>
      </div>
    </div>
  )
}

export default ServiceCard
