// Only the dashboard and the large points/task grid need the wider canvas.
// Keep the original Figma proportions for calendars, food, and other forms/lists.
export function pageLayout(tab: string): string {
  return tab === 'dashboard' || tab === 'points'
    ? 'max-w-[2400px] lg:px-8 2xl:px-10'
    : 'max-w-[1240px]'
}
