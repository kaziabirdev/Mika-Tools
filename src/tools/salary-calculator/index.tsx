import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, SelectField, Stat, fmt, grid2, grid3, num } from '../../components/calc';

type Period = 'hourly' | 'weekly' | 'biweekly' | 'monthly' | 'yearly';
const PERIODS: { value: Period; label: string }[] = [
  { value: 'hourly', label: 'Per hour' }, { value: 'weekly', label: 'Per week' },
  { value: 'biweekly', label: 'Every 2 weeks' }, { value: 'monthly', label: 'Per month' },
  { value: 'yearly', label: 'Per year' },
];

export default function SalaryCalculator() {
  const [amount, setAmount] = useState('60000');
  const [period, setPeriod] = useState<Period>('monthly');
  const [hoursPerWeek, setHoursPerWeek] = useState('40');
  const [weeksPerYear, setWeeksPerYear] = useState('52');

  const r = useMemo(() => {
    const a = num(amount); const h = num(hoursPerWeek); const w = num(weeksPerYear);
    if (a === null || h === null || w === null) return { error: 'Enter amount, hours per week and weeks per year.' as string | null };
    if (a < 0) return { error: 'Amount cannot be negative.' as string | null };
    if (h <= 0 || h > 168) return { error: 'Hours per week must be between 1 and 168.' as string | null };
    if (w <= 0 || w > 53) return { error: 'Weeks per year must be between 1 and 53.' as string | null };
    const yearly = period === 'hourly' ? a * h * w
      : period === 'weekly' ? a * w
      : period === 'biweekly' ? a * (w / 2)
      : period === 'monthly' ? a * 12
      : a;
    return {
      error: null as string | null, yearly,
      hourly: yearly / (h * w), weekly: yearly / w, biweekly: yearly / (w / 2),
      monthly: yearly / 12, daily: yearly / (w * 5),
    };
  }, [amount, period, hoursPerWeek, weeksPerYear]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Salary amount" value={amount} onChange={setAmount} min="0" />
          <SelectField label="Pay period" value={period} onChange={setPeriod} options={PERIODS} />
        </div>
        <div className={grid2}>
          <NumField label="Hours per week" value={hoursPerWeek} onChange={setHoursPerWeek} suffix="hrs" min="0" />
          <NumField label="Weeks per year" value={weeksPerYear} onChange={setWeeksPerYear} suffix="wks" min="0" />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.yearly !== undefined && (
        <ResultPanel copyText={`Yearly: ${fmt(r.yearly)}; monthly: ${fmt(r.monthly!)}; weekly: ${fmt(r.weekly!)}; hourly: ${fmt(r.hourly!)} (${hoursPerWeek} hrs/week, ${weeksPerYear} weeks/year, gross).`}>
          <Stat hero label="Yearly salary (gross)" value={fmt(r.yearly)} sub="before tax and deductions" />
          <div className={grid3}>
            <Stat label="Monthly" value={fmt(r.monthly!)} />
            <Stat label="Every 2 weeks" value={fmt(r.biweekly!)} />
            <Stat label="Weekly" value={fmt(r.weekly!)} />
            <Stat label="Daily (5-day week)" value={fmt(r.daily!)} />
            <Stat label="Hourly" value={fmt(r.hourly!)} />
            <Stat label="Hours per year" value={fmt(num(hoursPerWeek)! * num(weeksPerYear)!, 0)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
