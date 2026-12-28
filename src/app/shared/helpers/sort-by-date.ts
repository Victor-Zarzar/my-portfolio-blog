type DateValue = Date | string | null | undefined;

const getTime = (value: DateValue) =>
  value ? new Date(value).getTime() : Number.MAX_SAFE_INTEGER;

export function sortByDate<T>(
  items: readonly T[],
  getDate: (item: T) => DateValue,
): T[] {
  return [...items].sort((a, b) => getTime(getDate(a)) - getTime(getDate(b)));
}
