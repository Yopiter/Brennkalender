import { BrennkalenderTag } from '@/types';
import { randomInt } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';

const variation_in_minutes = 25;

// Convert HH:MM to minutes
function timeToMinutes(timeString: string): number {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

// Die CSV hat nur Daten für ein Jahr (imaginär 2025), für die jährliche Übersicht denken wir uns hier andere Jahre aus.
function extendForMoreYears(data: BrennkalenderTag[], years: number[]): BrennkalenderTag[] {
  let extendedData: BrennkalenderTag[] = [];
  years.forEach((year) => {
    extendedData = extendedData.concat(
      data.map((day) => ({
        ...day,
        year,
        minutesOn: day.minutesOn + randomInt(-variation_in_minutes, variation_in_minutes),
        plannedMinutesOn: day.plannedMinutesOn + randomInt(-variation_in_minutes, variation_in_minutes),
      })),
    );
  });
  return data.concat(extendedData);
}

export async function readBurningCalendarCSV(delimiter: string = ';'): Promise<BrennkalenderTag[]> {
  const csvPath = path.join(process.cwd(), 'burningCalendar_output.csv');
  const data = await fs.readFile(csvPath, 'utf-8');
  const lines = data.trim().split('\n');

  const data_for_2025 = lines.slice(1).map((line) => {
    const values = line.split(delimiter).map((v) => v.trim());
    const switchOff = values[2];
    const switchOn = values[3];

    // Brennzeit: Zeitraum 00:00-SwitchOff + Zeitraum SwitchOn-24:00.
    const minutesOn = timeToMinutes(switchOff) + timeToMinutes('24:00') - timeToMinutes(switchOn);
    // "Geplante Brennzeit" -> Zufällig generiert aktuell, weil nicht in der CSV enthalten
    const plannedMinutesOn = minutesOn + randomInt(-variation_in_minutes, variation_in_minutes);
    return {
      year: 2025,
      day: Number(values[0]),
      month: Number(values[1]),
      switchOffTime: switchOff,
      switchOnTime: switchOn,
      minutesOn,
      plannedMinutesOn,
    };
  });
  return extendForMoreYears(data_for_2025, [2024, 2023, 2022]);
}
