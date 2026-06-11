"use client";

import * as React from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import {
  DayButton,
  DayPicker,
  getDefaultClassNames,
  type DropdownProps,
} from "react-day-picker";
import { useLocale } from "next-intl";
import { ar, enUS } from "date-fns/locale";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select as RadixSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

// Map locale codes to date-fns locales
const dateFnsLocales: Record<string, typeof enUS> = {
  ar: ar,
  en: enUS,
};

function isRtlLocale(locale: string) {
  return (
    locale.toLowerCase() === "ar" || locale.toLowerCase().startsWith("ar-")
  );
}

function getDateFnsLocale(locale: string) {
  if (isRtlLocale(locale)) return ar;
  return dateFnsLocales[locale] || enUS;
}

function CalendarDropdown({
  options,
  value,
  onChange,
  disabled,
  className,
  style,
  ...props
}: DropdownProps) {
  const selectedValue = value == null ? undefined : String(value);
  const selectedOption = options?.find(
    (option) => String(option.value) === selectedValue
  );

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const [portalContainer, setPortalContainer] =
    React.useState<HTMLElement | null>(null);

  React.useEffect(() => {
    const container = triggerRef.current?.closest(
      '[data-slot="popover-content"]'
    ) as HTMLElement | null;
    setPortalContainer(container);
  }, []);

  return (
    <RadixSelect
      value={selectedValue}
      disabled={disabled}
      onValueChange={(nextValue) => {
        onChange?.({
          target: { value: nextValue },
        } as unknown as React.ChangeEvent<HTMLSelectElement>);
      }}
    >
      <SelectTrigger
        ref={triggerRef}
        aria-label={props["aria-label"]}
        className={cn(
          "h-8 w-auto min-w-[4.75rem] gap-1 border-0 bg-transparent px-2 py-1 text-sm font-medium text-[var(--color-text-primary)] shadow-none focus:ring-0 focus:ring-offset-0 focus:border-0 data-[state=open]:bg-[var(--color-bg-hover)]",
          className
        )}
        style={style}
      >
        <SelectValue>{selectedOption?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent container={portalContainer}>
        {options?.map((option) => (
          <SelectItem
            key={option.value}
            value={String(option.value)}
            disabled={option.disabled}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </RadixSelect>
  );
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  navLayout = "around",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
  const defaultClassNames = getDefaultClassNames();
  const locale = useLocale();
  const dateFnsLocale = getDateFnsLocale(locale);
  const isRtl = isRtlLocale(locale);
  // Always render outside day cells for proper flex alignment, but hide content when showOutsideDays=false
  const hideOutsideDaysContent = !showOutsideDays;

  return (
    <DayPicker
      showOutsideDays={true}
      locale={dateFnsLocale}
      dir={isRtl ? "rtl" : "ltr"}
      className={cn(
        "bg-background group/calendar p-0 [--cell-size:--spacing(8)] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
        className
      )}
      captionLayout={captionLayout}
      navLayout={navLayout}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale, { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("relative w-fit", defaultClassNames.root),
        months: cn("flex gap-4 flex-col md:flex-row", defaultClassNames.months),
        month: cn(
          "relative flex w-full flex-col gap-2",
          defaultClassNames.month
        ),
        nav: cn(
          defaultClassNames.nav,
          "absolute top-0 inset-x-0 z-10 flex h-8 items-center justify-between px-1"
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "absolute top-0 start-0 z-10 h-7 w-7 bg-transparent p-0 text-[var(--color-text-muted)] opacity-60 hover:opacity-100 hover:bg-[var(--color-bg-hover)]",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "absolute top-0 end-0 z-10 h-7 w-7 bg-transparent p-0 text-[var(--color-text-muted)] opacity-60 hover:opacity-100 hover:bg-[var(--color-bg-hover)]",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          defaultClassNames.month_caption,
          "relative z-0 flex h-8 w-full items-center justify-center mb-2 px-10 whitespace-nowrap"
        ),
        dropdowns: cn(
          "w-full flex flex-nowrap whitespace-nowrap items-center text-sm font-medium justify-center gap-2",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          defaultClassNames.dropdown_root,
          "relative rounded-md border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-hover)] transition-colors"
        ),
        dropdown: cn(
          defaultClassNames.dropdown,
          "absolute inset-0 cursor-pointer appearance-none opacity-0",
          "[color-scheme:dark]"
        ),
        caption_label: cn(
          "select-none font-medium text-[var(--color-text-primary)]",
          captionLayout === "label"
            ? "text-sm"
            : "rounded-md px-2 py-1 flex items-center gap-1 text-sm [&>svg]:text-[var(--color-text-muted)] [&>svg]:size-3.5",
          defaultClassNames.caption_label
        ),
        month_grid: cn(defaultClassNames.month_grid),
        table: cn(
          "w-full border-collapse",
          isRtl ? "[direction:rtl]" : "[direction:ltr]"
        ),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem] select-none",
          defaultClassNames.weekday
        ),
        week: cn("flex w-full mt-2", defaultClassNames.week),
        week_number_header: cn(
          "select-none w-(--cell-size)",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[0.8rem] select-none text-muted-foreground",
          defaultClassNames.week_number
        ),
        day: cn(
          "relative w-full h-full p-0 text-center group/day aspect-square select-none",
          "[&:has([data-selected])]:bg-[var(--color-primary)]/10",
          "[&:has([data-range-start])]:bg-transparent [&:has([data-range-start])]:rounded-s-md",
          "[&:has([data-range-end])]:bg-transparent [&:has([data-range-end])]:rounded-e-md",
          "[&:has([data-range-middle])]:bg-[var(--color-primary)]/10 [&:has([data-range-middle])]:rounded-none",
          defaultClassNames.day
        ),
        range_start: cn(
          "rounded-s-md bg-[var(--color-primary)] text-white",
          defaultClassNames.range_start
        ),
        range_middle: cn(
          "rounded-none bg-[var(--color-primary)]/15 text-[var(--color-text-primary)]",
          defaultClassNames.range_middle
        ),
        range_end: cn(
          "rounded-e-md bg-[var(--color-primary)] text-white",
          defaultClassNames.range_end
        ),
        today: cn(
          "bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] rounded-md ring-1 ring-[var(--color-border-secondary)]",
          defaultClassNames.today
        ),
        outside: cn(
          hideOutsideDaysContent
            ? "invisible pointer-events-none"
            : "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          );
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon
                className={cn("size-4", className)}
                style={{ transform: "none" }}
                {...props}
              />
            );
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-4", className)}
                style={{ transform: "none" }}
                {...props}
              />
            );
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          );
        },
        DayButton: CalendarDayButton,
        Dropdown: CalendarDropdown,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          );
        },
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "data-[selected-single=true]:bg-[var(--color-primary)] data-[selected-single=true]:text-white",
        "data-[range-start=true]:bg-[var(--color-primary)] data-[range-start=true]:text-white data-[range-start=true]:rounded-s-md",
        "data-[range-end=true]:bg-[var(--color-primary)] data-[range-end=true]:text-white data-[range-end=true]:rounded-e-md",
        "data-[range-middle=true]:bg-transparent data-[range-middle=true]:text-[var(--color-text-primary)]",
        "hover:bg-[var(--color-bg-hover)] data-[selected=true]:hover:bg-[var(--color-primary)] data-[selected=true]:hover:text-white",
        "group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-ring/50",
        "flex aspect-square size-auto w-full min-w-[2rem] flex-col gap-1 leading-none font-normal",
        "group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-2",
        "transition-colors duration-150",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
