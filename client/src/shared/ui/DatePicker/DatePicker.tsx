import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useFloatingPanel } from "../lib/useFloatingPanel";
import {
  addDays,
  addMonths,
  clampDate,
  dateKey,
  formatDisplay,
  isMonthOutOfRange,
  isOutOfRange,
  isSameDay,
  monthGrid,
  MONTH_NAMES,
  startOfDay,
  startOfMonth,
  weekdayLabels,
} from "./dateUtils";

export type DatePickerProps = {
  /** Selected date (time is ignored), or null for none. */
  value: Date | null;
  onChange: (date: Date | null) => void;
  label?: string;
  placeholder?: string;
  /** Shown under the field in red; also gives the field a red border. */
  error?: string;
  /** Muted text under the field when there's no error. */
  hint?: string;
  minDate?: Date;
  maxDate?: Date;
  /** Month shown when opening with no value. Defaults to today (clamped to min/max). */
  defaultMonth?: Date;
  /** 0 = Sunday, 1 = Monday. */
  weekStartsOn?: 0 | 1;
  /** Show a "Clear" button in the calendar. */
  clearable?: boolean;
  disabled?: boolean;
  size?: "md" | "lg";
  id?: string;
  className?: string;
};

type View = "days" | "months" | "years";

const PANEL_WIDTH = 296;
const PANEL_HEIGHT = 340;
const YEARS_PER_PAGE = 20;

export function DatePicker({
  value,
  onChange,
  label,
  placeholder = "Select a date",
  error,
  hint,
  minDate,
  maxDate,
  defaultMonth,
  weekStartsOn = 1,
  clearable = true,
  disabled = false,
  size = "lg",
  id,
  className = "",
}: DatePickerProps) {
  const autoId = useId();
  const fieldId = id ?? `date-${autoId}`;
  const dialogId = `${fieldId}-dialog`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<View>("days");
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));
  const [focused, setFocused] = useState(() => startOfDay(new Date()));

  const today = startOfDay(new Date());
  const min = minDate ? startOfDay(minDate) : undefined;
  const max = maxDate ? startOfDay(maxDate) : undefined;
  const todayAllowed = !isOutOfRange(today, min, max);

  /* ---------- open / close ---------- */

  function open() {
    if (disabled) return;
    const base = clampDate(value ? startOfDay(value) : startOfDay(defaultMonth ?? today), min, max);
    setFocused(base);
    setViewMonth(startOfMonth(base));
    setView("days");
    setIsOpen(true);
  }

  const close = useCallback((returnFocus = true) => {
    setIsOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  const closeWithoutFocus = useCallback(() => close(false), [close]);

  const { style: panelStyle } = useFloatingPanel({
    isOpen,
    triggerRef,
    panelRef,
    onOutsideClick: closeWithoutFocus,
    panelHeight: PANEL_HEIGHT,
    minWidth: PANEL_WIDTH,
  });

  function select(date: Date | null) {
    onChange(date);
    close();
  }

  // Move keyboard focus to the focused day whenever it changes.
  useEffect(() => {
    if (!isOpen || view !== "days") return;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${dateKey(focused)}"]`)?.focus();
  }, [focused, isOpen, view]);

  /* ---------- keyboard (day grid) ---------- */

  function moveFocus(next: Date) {
    const clamped = clampDate(next, min, max);
    setFocused(clamped);
    setViewMonth(startOfMonth(clamped));
  }

  function handleGridKeyDown(event: KeyboardEvent) {
    const keyMoves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
      Home: () => addDays(focused, -((focused.getDay() - weekStartsOn + 7) % 7)),
      End: () => addDays(focused, 6 - ((focused.getDay() - weekStartsOn + 7) % 7)),
    };

    const move = keyMoves[event.key];
    if (move) {
      event.preventDefault();
      moveFocus(move());
    }
  }

  function handlePanelKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (view === "days") close();
      else setView("days");
    }
  }

  /* ---------- header ---------- */

  const year = viewMonth.getFullYear();
  const yearPageStart = year - (((year % YEARS_PER_PAGE) + YEARS_PER_PAGE) % YEARS_PER_PAGE);

  const header = {
    days: {
      label: `${MONTH_NAMES[viewMonth.getMonth()]} ${year}`,
      onLabel: () => setView("years"),
      prev: () => setViewMonth(addMonths(viewMonth, -1)),
      next: () => setViewMonth(addMonths(viewMonth, 1)),
      prevDisabled: Boolean(min && addMonths(viewMonth, -1) < startOfMonth(min)),
      nextDisabled: Boolean(max && addMonths(viewMonth, 1) > max),
      unit: "month",
    },
    months: {
      label: String(year),
      onLabel: () => setView("years"),
      prev: () => setViewMonth(addMonths(viewMonth, -12)),
      next: () => setViewMonth(addMonths(viewMonth, 12)),
      prevDisabled: Boolean(min && year - 1 < min.getFullYear()),
      nextDisabled: Boolean(max && year + 1 > max.getFullYear()),
      unit: "year",
    },
    years: {
      label: `${yearPageStart} – ${yearPageStart + YEARS_PER_PAGE - 1}`,
      onLabel: () => setView("days"),
      prev: () => setViewMonth(addMonths(viewMonth, -12 * YEARS_PER_PAGE)),
      next: () => setViewMonth(addMonths(viewMonth, 12 * YEARS_PER_PAGE)),
      prevDisabled: Boolean(min && yearPageStart - 1 < min.getFullYear()),
      nextDisabled: Boolean(max && yearPageStart + YEARS_PER_PAGE > max.getFullYear()),
      unit: "years",
    },
  }[view];

  /* ---------- render ---------- */

  const sizeClasses = size === "lg" ? "h-14 rounded-2xl px-5 text-lg" : "h-11 rounded-xl px-4 text-sm";
  const cellBase = "flex items-center justify-center rounded-xl font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-orange-400";

  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-3 block text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        id={fieldId}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={dialogId}
        aria-invalid={Boolean(error)}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={(event) => {
          if (!isOpen && event.key === "ArrowDown") {
            event.preventDefault();
            open();
          }
        }}
        className={`
          flex w-full items-center gap-3 border bg-white text-left outline-none transition-all duration-200
          ${sizeClasses}
          ${error
            ? "border-red-300 focus-visible:ring-4 focus-visible:ring-red-100"
            : isOpen
              ? "border-orange-500 ring-4 ring-orange-100"
              : "border-slate-200 hover:border-orange-300 focus-visible:border-orange-500 focus-visible:ring-4 focus-visible:ring-orange-100"}
          disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-400
        `}
      >
        <CalendarDays size={size === "lg" ? 20 : 16} className={`shrink-0 ${isOpen ? "text-orange-500" : "text-slate-400"}`} />

        <span className={`min-w-0 flex-1 truncate ${value ? "text-slate-900" : "text-slate-400"}`}>
          {value ? formatDisplay(value) : placeholder}
        </span>

        <ChevronDown
          size={size === "lg" ? 20 : 16}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-orange-500" : ""}`}
        />
      </button>

      {error ? (
        <p className="mt-2 text-sm font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-2 text-sm text-slate-500">{hint}</p>
      ) : null}

      {isOpen &&
        panelStyle &&
        createPortal(
          <div
            ref={panelRef}
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-label={label ?? "Choose a date"}
            onKeyDown={handlePanelKeyDown}
            className="fixed z-[1000] rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_20px_50px_rgba(15,23,42,0.15)]"
            style={{ ...panelStyle, width: PANEL_WIDTH }}
          >
            {/* Header */}
            <div className="mb-1.5 flex items-center justify-between">
              <button
                type="button"
                onClick={header.onLabel}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold text-slate-900 transition hover:bg-orange-50 hover:text-orange-600"
              >
                {header.label}
                <ChevronDown size={16} className={`text-orange-500 transition-transform ${view !== "days" ? "rotate-180" : ""}`} />
              </button>

              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label={`Previous ${header.unit}`}
                  onClick={header.prev}
                  disabled={header.prevDisabled}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-orange-50 hover:text-orange-600 disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label={`Next ${header.unit}`}
                  onClick={header.next}
                  disabled={header.nextDisabled}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-orange-50 hover:text-orange-600 disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Days */}
            {view === "days" && (
              <div ref={gridRef} role="grid" aria-label={header.label} onKeyDown={handleGridKeyDown}>
                <div role="row" className="grid grid-cols-7">
                  {weekdayLabels(weekStartsOn).map((day) => (
                    <span key={day} role="columnheader" className="py-1 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {day}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-0.5">
                  {monthGrid(viewMonth, weekStartsOn).map((day) => {
                    const inMonth = day.getMonth() === viewMonth.getMonth();
                    const isSelected = Boolean(value && isSameDay(day, value));
                    const isToday = isSameDay(day, today);
                    const isDisabled = isOutOfRange(day, min, max);
                    const isFocused = isSameDay(day, focused);

                    return (
                      <button
                        key={dateKey(day)}
                        type="button"
                        role="gridcell"
                        data-date={dateKey(day)}
                        tabIndex={isFocused ? 0 : -1}
                        aria-selected={isSelected}
                        aria-current={isToday ? "date" : undefined}
                        aria-label={formatDisplay(day)}
                        disabled={isDisabled}
                        onClick={() => select(day)}
                        className={`
                          ${cellBase} h-8 text-[13px]
                          ${isSelected
                            ? "bg-orange-500 text-white shadow-md shadow-orange-500/30 hover:bg-orange-600"
                            : isToday
                              ? "text-orange-600 ring-1 ring-inset ring-orange-300 hover:bg-orange-50"
                              : inMonth
                                ? "text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                                : "text-slate-300 hover:bg-slate-50"}
                          disabled:pointer-events-none disabled:text-slate-200 disabled:ring-0
                        `}
                      >
                        {day.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Months */}
            {view === "months" && (
              <div className="grid grid-cols-3 gap-2 py-2">
                {MONTH_NAMES.map((name, monthIndex) => {
                  const isCurrent = value?.getFullYear() === year && value.getMonth() === monthIndex;
                  const isDisabled = isMonthOutOfRange(year, monthIndex, min, max);
                  return (
                    <button
                      key={name}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => {
                        setViewMonth(new Date(year, monthIndex, 1));
                        setFocused(clampDate(new Date(year, monthIndex, Math.min(focused.getDate(), 28)), min, max));
                        setView("days");
                      }}
                      className={`
                        ${cellBase} h-9 text-sm
                        ${isCurrent ? "bg-orange-500 text-white" : "text-slate-700 hover:bg-orange-50 hover:text-orange-600"}
                        disabled:pointer-events-none disabled:text-slate-200
                      `}
                    >
                      {name.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Years */}
            {view === "years" && (
              <div className="grid grid-cols-4 gap-2 py-1">
                {Array.from({ length: YEARS_PER_PAGE }, (_, i) => yearPageStart + i).map((y) => {
                  const isCurrent = value?.getFullYear() === y;
                  const isDisabled = Boolean((min && y < min.getFullYear()) || (max && y > max.getFullYear()));
                  return (
                    <button
                      key={y}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => {
                        setViewMonth(new Date(y, viewMonth.getMonth(), 1));
                        setView("months");
                      }}
                      className={`
                        ${cellBase} h-9 text-sm
                        ${isCurrent
                          ? "bg-orange-500 text-white"
                          : y === today.getFullYear()
                            ? "text-orange-600 ring-1 ring-inset ring-orange-300 hover:bg-orange-50"
                            : "text-slate-700 hover:bg-orange-50 hover:text-orange-600"}
                        disabled:pointer-events-none disabled:text-slate-200 disabled:ring-0
                      `}
                    >
                      {y}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            {(clearable || todayAllowed) && (
              <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
                {clearable ? (
                  <button
                    type="button"
                    onClick={() => select(null)}
                    disabled={!value}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
                  >
                    Clear
                  </button>
                ) : (
                  <span />
                )}

                {todayAllowed && (
                  <button
                    type="button"
                    onClick={() => select(today)}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
                  >
                    Today
                  </button>
                )}
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
