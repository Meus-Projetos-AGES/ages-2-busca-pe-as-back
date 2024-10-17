export const parseYearStringToDate = (yearString: string): Date => {
  const year = parseInt(yearString, 10);
  return new Date(year, 0, 1);
};
