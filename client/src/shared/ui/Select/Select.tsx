import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";
import { useFloatingPanel } from "../lib/useFloatingPanel";

export type SelectOption<V extends string = string> = {
  value: V;
  label: string;
  /** Optional leading visual, e.g. an icon or flag. */
  icon?: ReactNode;
  /** Optional muted second line. */
  description?: string;
  disabled?: boolean;
};

export type SelectProps<V extends string = string> = {
  options: SelectOption<V>[];
  /** Selected value, or "" for none. */
  value: V | "";
  onChange: (value: V) => void;
  placeholder?: string;
  label?: string;
  /** Shown under the field in red; also gives the field a red border. */
  error?: string;
  /** Muted text under the field when there's no error. */
  hint?: string;
  disabled?: boolean;
  /** Show a search box in the list. Defaults to on for lists longer than 8 options. */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  size?: "md" | "lg";
  /** Leading icon inside the trigger (e.g. <Globe size={18} />). */
  leadingIcon?: ReactNode;
  id?: string;
  name?: string;
  className?: string;
};

const PANEL_MAX_HEIGHT = 320;

export function Select<V extends string = string>({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  label,
  error,
  hint,
  disabled = false,
  searchable,
  searchPlaceholder = "Search...",
  emptyMessage = "No results found",
  size = "lg",
  leadingIcon,
  id,
  name,
  className = "",
}: SelectProps<V>) {
  const autoId = useId();
  const fieldId = id ?? `select-${autoId}`;
  const listboxId = `${fieldId}-listbox`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const showSearch = searchable ?? options.length > 8;
  const selected = options.find((option) => option.value === value);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((option) => option.label.toLowerCase().includes(needle));
  }, [options, query]);

  /* ---------- open / close ---------- */

  const open = useCallback(() => {
    if (disabled) return;
    setQuery("");
    // Highlight the selected option, or the first enabled one.
    const selectedIndex = options.findIndex((option) => option.value === value);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabled(options, 0, 1));
    setIsOpen(true);
  }, [disabled, options, value]);

  const close = useCallback((returnFocus = true) => {
    setIsOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  function choose(option: SelectOption<V> | undefined) {
    if (!option || option.disabled) return;
    onChange(option.value);
    close();
  }

  // Focus the search box when it opens.
  useEffect(() => {
    if (isOpen && showSearch) searchRef.current?.focus();
  }, [isOpen, showSearch]);

  /* ---------- positioning (portal, so scroll containers can't clip it) ---------- */

  const closeWithoutFocus = useCallback(() => close(false), [close]);
  const { style: panelStyle } = useFloatingPanel({
    isOpen,
    triggerRef,
    panelRef,
    onOutsideClick: closeWithoutFocus,
    panelHeight: PANEL_MAX_HEIGHT,
  });

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    const item = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    item?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  /* ---------- keyboard ---------- */

  function handleKeyDown(event: KeyboardEvent) {
    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        open();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => firstEnabled(filtered, index + 1, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => firstEnabled(filtered, index - 1, -1));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(firstEnabled(filtered, 0, 1));
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(firstEnabled(filtered, filtered.length - 1, -1));
        break;
      case "Enter":
        event.preventDefault();
        choose(filtered[activeIndex]);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  }

  /* ---------- render ---------- */

  const sizeClasses = size === "lg" ? "h-14 rounded-2xl px-5 text-lg" : "h-11 rounded-xl px-4 text-sm";
  const activeOptionId = activeIndex >= 0 ? `${fieldId}-option-${activeIndex}` : undefined;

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
        name={name}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={isOpen && !showSearch ? activeOptionId : undefined}
        aria-invalid={Boolean(error)}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleKeyDown}
        className={`
          group flex w-full items-center gap-3 border bg-white text-left outline-none transition-all duration-200
          ${sizeClasses}
          ${error
            ? "border-red-300 focus-visible:ring-4 focus-visible:ring-red-100"
            : isOpen
              ? "border-orange-500 ring-4 ring-orange-100"
              : "border-slate-200 hover:border-orange-300 focus-visible:border-orange-500 focus-visible:ring-4 focus-visible:ring-orange-100"}
          disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-400
        `}
      >
        {leadingIcon && <span className="shrink-0 text-slate-400">{leadingIcon}</span>}

        {selected?.icon && <span className="shrink-0">{selected.icon}</span>}

        <span className={`min-w-0 flex-1 truncate ${selected ? "text-slate-900" : "text-slate-400"}`}>
          {selected ? selected.label : placeholder}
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
            className="fixed z-[1000] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_50px_rgba(15,23,42,0.15)]"
            style={panelStyle}
          >
            {showSearch && (
              <div className="border-b border-slate-100 p-2">
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 focus-within:bg-orange-50/60">
                  <Search size={16} className="shrink-0 text-slate-400" />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setActiveIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={searchPlaceholder}
                    role="searchbox"
                    aria-controls={listboxId}
                    aria-activedescendant={activeOptionId}
                    className="h-10 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>
            )}

            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={label ?? placeholder}
              className="overflow-y-auto p-1.5"
              style={{ maxHeight: PANEL_MAX_HEIGHT - (showSearch ? 57 : 0) }}
            >
              {filtered.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-slate-400">{emptyMessage}</li>
              )}

              {filtered.map((option, index) => {
                const isSelected = option.value === value;
                const isActive = index === activeIndex;
                return (
                  <li
                    key={option.value}
                    id={`${fieldId}-option-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled}
                    onPointerMove={() => !option.disabled && setActiveIndex(index)}
                    onClick={() => choose(option)}
                    className={`
                      flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors
                      ${option.disabled ? "cursor-not-allowed opacity-40" : ""}
                      ${isActive && !option.disabled ? "bg-orange-50" : ""}
                      ${isSelected ? "font-semibold text-orange-600" : "text-slate-700"}
                    `}
                  >
                    {option.icon && <span className="shrink-0">{option.icon}</span>}

                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{option.label}</span>
                      {option.description && (
                        <span className="block truncate text-xs font-normal text-slate-400">{option.description}</span>
                      )}
                    </span>

                    {isSelected && <Check size={16} className="shrink-0 text-orange-500" />}
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body
        )}
    </div>
  );
}

/** Index of the nearest enabled option starting at `from`, moving in `step`; clamps at the ends. */
function firstEnabled<V extends string>(options: SelectOption<V>[], from: number, step: 1 | -1) {
  if (options.length === 0) return -1;
  let index = Math.max(0, Math.min(options.length - 1, from));
  while (index >= 0 && index < options.length) {
    if (!options[index].disabled) return index;
    index += step;
  }
  // Nothing enabled in that direction: stay on the closest edge that is enabled.
  return options.findIndex((option) => !option.disabled);
}
