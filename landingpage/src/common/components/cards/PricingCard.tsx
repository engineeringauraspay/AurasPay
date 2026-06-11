import { useTheme } from "@/common/contexts/ThemeProvider";
import { IconCircleCheck } from "@tabler/icons";
import chroma from "chroma-js";
import classNames from "classnames";
import React from "react";
import NextButton, { ButtonType } from "../buttons/NextButton";

export type PricingCardType = {
  name: string;
  description: string;
  interval?: string;
  price?: number | string;
  buttton: ButtonType;
  features: string[];
  includeLocalTaxesInformation?: boolean;
  featured?: boolean;
};

export default function PricingCard({
  name,
  description,
  interval,
  price,
  buttton,
  features,
  includeLocalTaxesInformation,
  featured,
}: PricingCardType) {
  const { gradient } = useTheme();

  const gradientStyle = () => {
    if (featured)
      return {
        backgroundImage: `linear-gradient(to bottom right, ${
          gradient.from
        } 0%,${chroma.mix(gradient.from, gradient.to).hex()} 50%, ${
          gradient.to
        } 100%)`,
      };
  };

  const featuredBackgroundWrapperClass = featured
    ? "relative -top-6"
    : "dark:bg-neutral-900/60 light:bg-white";

  const featuredBackgroundClass = featured
    ? "backdrop-blur h-full dark:bg-black/80 light:bg-white/95"
    : "";

  return (
    <div
      className={classNames(
        "rounded-md border p-1 shadow-sm backdrop-blur dark:border-neutral-800 light:border-slate-200",
        featuredBackgroundWrapperClass
      )}
      style={gradientStyle()}
    >
      <div className={classNames("p-4 sm:p-6", featuredBackgroundClass)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-medium dark:text-white light:text-slate-900">{name}</h2>
          {featured && (
            <div className="bg-main button-text flex rounded-full py-1 px-2 text-[10px] uppercase">
              Most Popular
            </div>
          )}
        </div>
        <p className="my-2 mt-3 text-sm font-normal dark:text-gray-400 light:text-slate-700">{description}</p>
        <div className="my-6 w-full rounded-md border p-3 md:p-4 dark:border-neutral-800/50 dark:bg-neutral-900/60 light:border-slate-200 light:bg-slate-50">
          <div
            className={classNames(
              "flex flex-wrap items-center gap-4 md:justify-center",
              price || interval || includeLocalTaxesInformation ? "mb-4" : ""
            )}
          >
            {price && (
              <p className="text-2xl font-bold sm:text-3xl dark:text-white light:text-slate-900">
                {price}
              </p>
            )}
            <div className="text-xs">
              {interval && <p className=" text-sm dark:text-white light:text-slate-900 ">{interval}</p>}
              {includeLocalTaxesInformation && (
                <p className="text-xs font-normal dark:text-neutral-500 light:text-slate-500">
                  plus local taxes
                </p>
              )}
            </div>
          </div>
          {featured ? (
            <NextButton
              {...buttton}
              className="text-center md:w-full"
              type="primary"
            />
          ) : (
            <NextButton
              {...buttton}
              className="text-center md:w-full"
              type="secondary"
            />
          )}
        </div>
        <ul className="flex flex-col gap-3 dark:text-slate-300 light:text-slate-700">
          {features.map((feature, index) => (
            <li className="flex items-start gap-3" key={index}>
              <span>
                <IconCircleCheck
                  className="mt-[2px] shrink-0 text-green-500"
                  size={16}
                />
              </span>
              <div className="text-sm">{feature}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
