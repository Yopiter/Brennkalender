'use client';
import { BrennkalenderTag } from '@/types';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  TooltipContentProps,
  XAxis,
  YAxis,
} from 'recharts';

type BrennkalenderGraphProps = {
  data: BrennkalenderTag[];
  title?: string;
};

type DataAggregation = {
  name: string;
  steuerung: number;
  brennkalender: number;
};

const COLOR_STEUERUNG = '#1976d2';
const COLOR_BRENNKALENDER = '#797777';

function formatDate(year: number, month?: number, day?: number): string {
  const dayPart = day ? `/${day.toString().padStart(2, '0')}` : '';
  const monthPart = month ? `/${month.toString().padStart(2, '0')}` : '';
  return year.toString() + monthPart + dayPart;
}

function aggregateData(data: BrennkalenderTag[], field: 'month' | 'year' | 'day'): DataAggregation[] {
  if (field === 'day') {
    return data.map((dayData) => ({
      name: formatDate(dayData.year, dayData.month, dayData.day),
      steuerung: dayData.minutesOn,
      brennkalender: dayData.plannedMinutesOn,
    }));
  }
  const map = new Map<string, { minutesOn: number; plannedMinutesOn: number }>();
  data.forEach((dayData) => {
    // Zu bedenken: Diese Funktion beruht darauf dass die Keys lexikalisch sortierbar sind. Ist das nicht der Fall (anderes Datumsformat bspw.) müsste die Sortierung angepasst werden.
    const name = formatDate(dayData.year, field == 'month' ? dayData.month : undefined);
    const prevAggregate = map.get(name) ?? { minutesOn: 0, plannedMinutesOn: 0 };
    map.set(name, {
      minutesOn: prevAggregate.minutesOn + dayData.minutesOn,
      plannedMinutesOn: prevAggregate.plannedMinutesOn + dayData.plannedMinutesOn,
    });
  });
  return [...map.entries()].sort().map(([name, { minutesOn, plannedMinutesOn }]) => ({
    name,
    steuerung: minutesOn,
    brennkalender: plannedMinutesOn,
  }));
}

function formatMinutes(nMinutes: number): string {
  const nHours = Math.floor(nMinutes / 60);
  const remainingMinutes = nMinutes % 60;
  // Geschmacksfrage: Bei 0 h oder 0 min nur die relevante Einheit anzeigen, oder immer beides? Erst mal kürzen.
  if (nHours === 0) return `${remainingMinutes} min`;
  if (remainingMinutes === 0) return `${nHours} h`;
  return `${nHours} h ${remainingMinutes} min`;
}

// Kleinere Komponenten für den Tooltip und die Legende

const LegendItem: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    {/* Die Farbbox des Legendeneintrags */}
    <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: color, flexShrink: 0 }} />
    <Typography variant='body2' color='text.secondary'>
      {label}
    </Typography>
  </Box>
);

const TooltipRow: React.FC<{ color: string; label: string; value: number }> = ({ color, label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 3 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: color, flexShrink: 0 }} />
      <Typography variant='body2' color='text.secondary'>
        {label}
      </Typography>
    </Box>
    <Typography variant='body2' fontWeight={500}>
      {formatMinutes(value)}
    </Typography>
  </Box>
);

// Custom Tooltip, um die Werte ordentlich formatiert anzuzeigen, und gleich eine Differenz zu sehen.
function CustomTooltip({ active, payload, label }: TooltipContentProps) {
  const theme = useTheme();
  if (!active || !payload?.length) return <></>;

  const value_steuerung = Number(payload.find((p) => p.dataKey === 'steuerung')?.value) ?? 0;
  const value_brennkalender = Number(payload.find((p) => p.dataKey === 'brennkalender')?.value) ?? 0;
  const diff = value_steuerung - value_brennkalender;

  const diffLabel = diff > 0 ? `${formatMinutes(diff)} mehr` : `${formatMinutes(Math.abs(diff))} weniger`;

  const diffColor =
    diff > 0 ? theme.palette.error.main : diff < 0 ? theme.palette.success.main : theme.palette.text.disabled;

  return (
    <Card elevation={3} sx={{ minWidth: 230 }}>
      <CardContent sx={{ p: '12px 16px !important' }}>
        <Typography variant='subtitle2' gutterBottom>
          {label}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <TooltipRow color={COLOR_STEUERUNG} label='Steuerung' value={value_steuerung} />
          <TooltipRow color={COLOR_BRENNKALENDER} label='Brennkalender' value={value_brennkalender} />
          <Divider sx={{ my: 0.5 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant='caption' color='text.disabled'>
              Differenz
            </Typography>
            <Typography variant='body2' fontWeight={500} sx={{ color: diffColor }}>
              {diffLabel}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export function BrennkalenderGraph({ data, title = 'Brennkalender vs. Steuerung' }: BrennkalenderGraphProps) {
  const theme = useTheme();
  const [aggregationLevel, setAggregationLevel] = useState<'day' | 'month' | 'year'>('month');
  const [startYear, setStartYear] = useState<number | null>(null);
  const [startMonth, setStartMonth] = useState<number | null>(null);
  const [nDatapointsInGraph, setNDatapointsInGraph] = useState(30);

  // Leichtes Overengineering: Die verfügbaren Jahre und filteredData könnten auch einfach bei jedem Render neu extrahiert werden, bei so kleinen Datenmengen, aber Memoization ist sauberer, wenn auch weniger gut lesbar.
  const availableYears = useMemo(() => [...new Set(data.map((d) => d.year))].sort((a, b) => b - a), []);
  const availableMonths = Array.from({ length: 12 }, (_, i) => i + 1);

  const filteredData = useMemo(() => {
    if (!startYear) return data;
    return data.filter((d) => d.year > startYear || (d.year === startYear && (!startMonth || d.month >= startMonth)));
  }, [startYear, startMonth]);

  const rows = useMemo(() => aggregateData(filteredData, aggregationLevel), [filteredData, aggregationLevel]);
  const limitedRows = useMemo(() => rows.slice(0, nDatapointsInGraph), [rows, nDatapointsInGraph]);

  const subheaderText = `Steuerung vs. Brennkalender · Aggregiert nach ${{ day: 'Tag', month: 'Monat', year: 'Jahr' }[aggregationLevel]}`;

  return (
    <Card variant='outlined' sx={{ height: '100vh', width: '100vw' }}>
      <CardHeader
        title={<Typography variant='h6'>{title}</Typography>}
        subheader={<Typography variant='body2'>{subheaderText}</Typography>}
        action={
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', pt: 1, pr: 1 }}>
            <LegendItem color={COLOR_STEUERUNG} label='Steuerung' />
            <LegendItem color={COLOR_BRENNKALENDER} label='Brennkalender' />
          </Box>
        }
      />
      <Divider />
      <CardContent sx={{ height: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2, gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
          <FormControl component='fieldset'>
            <FormLabel component='legend' sx={{ textAlign: 'center' }}>
              Aggregation
            </FormLabel>
            <RadioGroup
              row
              value={aggregationLevel}
              onChange={(e) => setAggregationLevel(e.target.value as 'day' | 'month' | 'year')}
            >
              <FormControlLabel value='day' control={<Radio />} label='Tag' />
              <FormControlLabel value='month' control={<Radio />} label='Monat' />
              <FormControlLabel value='year' control={<Radio />} label='Jahr' />
            </RadioGroup>
          </FormControl>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl size='small' sx={{ minWidth: 100 }}>
              <InputLabel>Start Jahr</InputLabel>
              <Select
                value={startYear ?? ''}
                label='Start Jahr'
                onChange={(e) => setStartYear(e.target.value ? Number(e.target.value) : null)}
                sx={{ width: 150 }}
              >
                <MenuItem value=''>
                  <em>Alle</em>
                </MenuItem>
                {availableYears.map((year) => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size='small' sx={{ minWidth: 100 }}>
              <InputLabel>Start Monat</InputLabel>
              <Select
                value={startMonth ?? ''}
                label='Start Monat'
                onChange={(e) => setStartMonth(e.target.value ? Number(e.target.value) : null)}
                sx={{ width: 150 }}
              >
                <MenuItem value=''>
                  <em>Alle</em>
                </MenuItem>
                {availableMonths.map((month) => (
                  <MenuItem key={month} value={month}>
                    {month}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label='Maximale Datenpunkte'
              type='number'
              size='small'
              value={nDatapointsInGraph}
              onChange={(e) => setNDatapointsInGraph(Math.max(5, Math.min(100, Number(e.target.value))))}
              sx={{ width: 150 }}
            />
          </Box>
        </Box>
        <ResponsiveContainer width='100%' height='70%'>
          <BarChart
            data={limitedRows}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            barCategoryGap='30%'
            barGap={3}
          >
            <CartesianGrid vertical={false} stroke={theme.palette.divider} />
            <XAxis
              dataKey='name'
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 13,
                fill: theme.palette.text.secondary,
                fontFamily: theme.typography.fontFamily,
              }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => (v >= 60 ? `${Math.floor(v / 60)}h` : `${v}m`)}
              tick={{
                fontSize: 12,
                fill: theme.palette.text.disabled,
                fontFamily: theme.typography.fontFamily,
              }}
              width={40}
            />
            <Tooltip content={CustomTooltip} cursor={{ fill: theme.palette.action.hover }} />
            <Bar dataKey='steuerung' name='Steuerung' fill={COLOR_STEUERUNG} radius={[4, 4, 0, 0]} />
            <Bar dataKey='brennkalender' name='Brennkalender' fill={COLOR_BRENNKALENDER} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default BrennkalenderGraph;
