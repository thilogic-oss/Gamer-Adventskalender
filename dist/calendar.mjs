// Keep saved adventures while presenting only the days available in this mode.
export function calendarDoorState(day, progress, calendar, free = false) {
 const locked = !free && day > calendar.unlocked;
 return {
  locked,
  opened: !locked && Boolean(progress.opened?.[day]),
  record: locked ? undefined : progress.levels?.[day]
 };
}

export function calendarSummary(progress, calendar, free = false) {
 let opened = 0, completed = 0;
 for (let day = 1; day <= 24; day++) {
  const state = calendarDoorState(day, progress, calendar, free);
  if (state.opened) opened++;
  if (state.record?.complete) completed++;
 }
 return { opened, completed };
}
