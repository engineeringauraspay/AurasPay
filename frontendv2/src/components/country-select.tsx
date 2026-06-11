"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, inputVariants } from "@/components/ui/Input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getCountries, type Country } from "react-phone-number-input";
import * as Flags from "country-flag-icons/react/3x2";

// Type for the Flags object
type FlagsType = typeof Flags;
type FlagKey = keyof FlagsType;

interface CountrySelectProps {
  value?: Country;
  onChange?: (country: Country | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  label?: string;
  errorMessage?: string;
  helperText?: string;
  countries?: Country[];
}

const CountrySelect = React.forwardRef<HTMLDivElement, CountrySelectProps>(
  (
    {
      value,
      onChange,
      placeholder = "Select country",
      disabled = false,
      className,
      label,
      errorMessage,
      helperText,
      countries = getCountries(),
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState("");
    const [selectedCountry, setSelectedCountry] = React.useState<
      Country | undefined
    >(value);

    // Filter countries based on search
    const filteredCountries = React.useMemo(() => {
      if (!searchQuery) return countries;
      return countries.filter((country) => {
        const countryName = new Intl.DisplayNames(["en"], {
          type: "region",
        }).of(country);
        return (
          countryName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          country.toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    }, [countries, searchQuery]);

    // Handle country selection
    const handleCountrySelect = (country: Country) => {
      setSelectedCountry(country);
      setIsOpen(false);
      setSearchQuery("");
      onChange?.(country);
    };

    // Get country flag component
    const getCountryFlag = (country: Country) => {
      const FlagComponent = Flags[country as FlagKey];
      return FlagComponent ? (
        <FlagComponent
          title={country}
          className="w-5 h-4 rounded-sm shrink-0"
        />
      ) : (
        <span className="text-sm text-[var(--color-text-muted)]">
          {country}
        </span>
      );
    };

    // Get country name
    const getCountryName = (country: Country) => {
      try {
        return (
          new Intl.DisplayNames(["en"], { type: "region" }).of(country) ||
          country
        );
      } catch {
        return country;
      }
    };

    // Update internal state when external value changes
    React.useEffect(() => {
      setSelectedCountry(value);
    }, [value]);

    return (
      <div ref={ref} className={cn("w-full", className)}>
        {label && (
          <label className="block text-[var(--color-text-secondary)] text-sm font-medium mb-2">
            {label}
          </label>
        )}

        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              className={cn(
                inputVariants({
                  size: "md",
                  state: errorMessage ? "error" : "default",
                }),
                "w-full justify-between flex items-center cursor-pointer",
                !selectedCountry && "text-[var(--color-text-placeholder)]"
              )}
            >
              <div className="flex items-center gap-2">
                {selectedCountry ? (
                  <>
                    {getCountryFlag(selectedCountry)}
                    <span>{getCountryName(selectedCountry)}</span>
                  </>
                ) : (
                  <span>{placeholder}</span>
                )}
              </div>
              <ChevronDown className="w-4 h-4 opacity-50" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            {/* Search Input */}
            <div className="p-3 border-b border-[var(--color-border-primary)]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)] z-10" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search countries..."
                  size="sm"
                  className="pl-10"
                />
              </div>
            </div>

            {/* Countries List */}
            <div className="max-h-48 overflow-y-auto">
              {filteredCountries.length > 0 ? (
                filteredCountries.map((country) => (
                  <button
                    key={country}
                    type="button"
                    onClick={() => handleCountrySelect(country)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-[var(--color-bg-hover)] transition-colors",
                      selectedCountry === country &&
                        "bg-[var(--color-bg-hover)]"
                    )}
                  >
                    {getCountryFlag(country)}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-[var(--color-text-primary)] truncate">
                        {getCountryName(country)}
                      </div>
                    </div>
                    {selectedCountry === country && (
                      <Check className="w-4 h-4 text-[var(--color-primary)]" />
                    )}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-[var(--color-text-muted)] text-center">
                  No countries found
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>

        {/* Error/Helper Text */}
        {errorMessage && (
          <p className="mt-1 text-sm text-red-400">{errorMessage}</p>
        )}
        {helperText && !errorMessage && (
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

CountrySelect.displayName = "CountrySelect";

export { CountrySelect, type CountrySelectProps };
