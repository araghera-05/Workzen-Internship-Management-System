/**
 * Calendar-safe date utilities that preserve "YYYY-MM-DD" values
 * without shifting across local/UTC timezone offsets.
 */

const CALENDAR_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Formats a calendar date ("YYYY-MM-DD"), ISO timestamp, or Date instance
 * as a local "YYYY-MM-DD" string suitable for HTML date inputs.
 */
export const toDateInputValue = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (CALENDAR_DATE_REGEX.test(trimmed)) {
      return trimmed;
    }
  }

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Returns today's local calendar date as "YYYY-MM-DD".
 */
export const getTodayDateString = () => toDateInputValue(new Date());

/**
 * Parses a calendar date ("YYYY-MM-DD") at local midnight or a timestamp string
 * into a Date instance for display formatting or chronological sorting.
 */
export const parseCalendarDate = (value) => {
  if (!value) return null;

  if (typeof value === "string") {
    const match = value.trim().match(CALENDAR_DATE_REGEX);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
  }

  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Formats a date or timestamp for UI display without UTC off-by-one shifts.
 */
export const formatDisplayDate = (value, options, fallback = "—") => {
  const parsed = parseCalendarDate(value);
  if (!parsed) return fallback;
  return options
    ? parsed.toLocaleDateString(undefined, options)
    : parsed.toLocaleDateString();
};
