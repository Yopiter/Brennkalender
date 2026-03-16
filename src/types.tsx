// Single line in the import csv, with an additional key for the calculated "Brennzeit" and "geplante Brennzeit" (which is currently just a random variation of the actual time)
export type BrennkalenderTag = {
  year: number;
  day: number;
  month: number;
  switchOffTime: string;
  switchOnTime: string;
  minutesOn: number;
  plannedMinutesOn: number;
};
