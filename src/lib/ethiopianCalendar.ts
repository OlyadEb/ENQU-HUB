// Ethiopian Calendar conversion utilities
// The Ethiopian calendar is approximately 7-8 years behind the Gregorian calendar
// Ethiopian New Year (Meskerem 1) falls on September 11 (or September 12 in leap years)

export interface EthiopianDate {
  year: number;
  month: number;
  day: number;
}

// Helper: Is Gregorian year a leap year?
function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

// Helper: Get day of year for a Gregorian date (1-based)
function getDayOfYear(date: Date): number {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-based
  const day = date.getDate();
  
  const daysInMonths = [31, isGregorianLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let dayOfYear = day;
  for (let i = 0; i < month; i++) {
    dayOfYear += daysInMonths[i];
  }
  return dayOfYear;
}

// Convert Gregorian date to Ethiopian date
export function toEthiopian(date: Date): EthiopianDate {
  const year = date.getFullYear();
  const dayOfYear = getDayOfYear(date);
  
  // Ethiopian New Year (Meskerem 1) = September 11 (or 12 in Gregorian leap year)
  // September 11 is the 254th day of a normal year, or 255th in a leap year
  // September 12 is the 256th day of a leap year
  const isLeap = isGregorianLeapYear(year);
  const newYearDayOfYear = isLeap ? 256 : 254; // Sep 11 = day 254, Sep 12 = day 256 (leap)
  
  let ethiopianYear: number;
  let ethiopianDayOfYear: number;
  
  if (dayOfYear >= newYearDayOfYear) {
    // After Ethiopian New Year in current Gregorian year
    ethiopianYear = year - 7;
    ethiopianDayOfYear = dayOfYear - newYearDayOfYear + 1;
  } else {
    // Before Ethiopian New Year - still in previous Ethiopian year
    ethiopianYear = year - 8;
    // Calculate days from previous Gregorian year's Ethiopian New Year
    const prevYearIsLeap = isGregorianLeapYear(year - 1);
    const prevNewYearDay = prevYearIsLeap ? 256 : 254;
    const daysInPrevYear = prevYearIsLeap ? 366 : 365;
    ethiopianDayOfYear = (daysInPrevYear - prevNewYearDay + 1) + dayOfYear;
  }
  
  // Ethiopian calendar: 12 months of 30 days + Pagume (5 or 6 days)
  const ethiopianMonth = Math.min(13, Math.floor((ethiopianDayOfYear - 1) / 30) + 1);
  const ethiopianDay = ((ethiopianDayOfYear - 1) % 30) + 1;
  
  return {
    year: ethiopianYear,
    month: ethiopianMonth,
    day: ethiopianDay,
  };
}

// Convert Ethiopian date to Gregorian date
export function toGregorian(ethDate: EthiopianDate): Date {
  const { year, month, day } = ethDate;
  
  // Calculate day of Ethiopian year (1-based)
  const ethiopianDayOfYear = (month - 1) * 30 + day;
  
  // Ethiopian New Year corresponds to September 11/12 of Gregorian year + 7 (or +8)
  const gregorianYear = year + 7;
  
  // Check if this Gregorian year is a leap year
  const isLeap = isGregorianLeapYear(gregorianYear);
  const newYearDayOfYear = isLeap ? 256 : 254;
  
  // Calculate the Gregorian day of year
  let gregorianDayOfYear = newYearDayOfYear + ethiopianDayOfYear - 1;
  let targetYear = gregorianYear;
  
  // Check if we overflow into next Gregorian year
  const daysInYear = isLeap ? 366 : 365;
  if (gregorianDayOfYear > daysInYear) {
    gregorianDayOfYear -= daysInYear;
    targetYear = gregorianYear + 1;
  }
  
  // Convert day of year to month and day
  const targetIsLeap = isGregorianLeapYear(targetYear);
  const daysInMonths = [31, targetIsLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  
  let remainingDays = gregorianDayOfYear;
  let gregorianMonth = 0;
  
  for (let i = 0; i < 12; i++) {
    if (remainingDays <= daysInMonths[i]) {
      gregorianMonth = i;
      break;
    }
    remainingDays -= daysInMonths[i];
  }
  
  return new Date(targetYear, gregorianMonth, remainingDays);
}

// Get number of days in Ethiopian month
export function getDaysInEthiopianMonth(year: number, month: number): number {
  if (month <= 12) return 30;
  // Pagume (13th month) - 5 or 6 days
  return isEthiopianLeapYear(year) ? 6 : 5;
}

// Check if Ethiopian year is a leap year
// Ethiopian leap year comes every 4 years with no exception like Gregorian
// A year is leap if (year + 1) % 4 === 0
export function isEthiopianLeapYear(year: number): boolean {
  return (year + 1) % 4 === 0;
}

// Get current Ethiopian date
export function getCurrentEthiopianDate(): EthiopianDate {
  return toEthiopian(new Date());
}

// Format Ethiopian date
export function formatEthiopianDate(ethDate: EthiopianDate, monthNames: string[]): string {
  return `${monthNames[ethDate.month - 1]} ${ethDate.day}, ${ethDate.year}`;
}
