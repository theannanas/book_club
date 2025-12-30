/**
 * Get the first Tuesday of a given month and year
 */
export const getFirstTuesdayOfMonth = (year: number, month: number): Date => {
  // Month is 0-indexed in JavaScript Date
  const firstDayOfMonth = new Date(year, month, 1);
  const dayOfWeek = firstDayOfMonth.getDay();

  // Tuesday is day 2 (0=Sunday, 1=Monday, 2=Tuesday, etc.)
  const daysUntilTuesday = dayOfWeek <= 2 ? 2 - dayOfWeek : 9 - dayOfWeek;

  const firstTuesday = new Date(year, month, 1 + daysUntilTuesday);

  // Set to 7:00 PM by default
  firstTuesday.setHours(19, 0, 0, 0);

  return firstTuesday;
};

/**
 * Generate meeting dates for the next N months
 */
export const generateMeetingDates = (numberOfMonths: number): Date[] => {
  const dates: Date[] = [];
  const today = new Date();

  for (let i = 0; i < numberOfMonths; i++) {
    const targetDate = new Date(today.getFullYear(), today.getMonth() + i, 1);
    const firstTuesday = getFirstTuesdayOfMonth(
      targetDate.getFullYear(),
      targetDate.getMonth()
    );

    // Only include future dates
    if (firstTuesday > today) {
      dates.push(firstTuesday);
    }
  }

  return dates;
};
