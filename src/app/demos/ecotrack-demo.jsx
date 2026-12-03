'use client';

import { useState } from 'react';
import { Building2, CheckCircle2, Gauge, Leaf, TriangleAlert, Zap } from 'lucide-react';

const DAYS = [
  { day: 'Wed', date: 'Nov 25' },
  { day: 'Thu', date: 'Nov 26' },
  { day: 'Fri', date: 'Nov 27' },
  { day: 'Sat', date: 'Nov 28' },
  { day: 'Sun', date: 'Nov 29' },
  { day: 'Mon', date: 'Nov 30' },
  { day: 'Tue', date: 'Dec 1' },
];

const BUILDINGS = {
  library: {
    name: 'Central Library',
    dailyTarget: 250,
    electricity: [680, 645, 670, 505, 470, 625, 570],
  },
  engineering: {
    name: 'Engineering Labs',
    dailyTarget: 370,
    electricity: [915, 940, 918, 775, 760, 980, 995],
  },
  studentCenter: {
    name: 'Student Center',
    dailyTarget: 210,
    electricity: [440, 488, 505, 390, 380, 498, 480],
  },
};

const EMISSIONS_FACTOR = 0.42;
const CHART_MAX = 500;
const number = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });

export default function EcoTrackDemo() {
  const [selectedBuilding, setSelectedBuilding] = useState('library');
  const [targets, setTargets] = useState({});
  const building = BUILDINGS[selectedBuilding];
  const target = targets[selectedBuilding] ?? building.dailyTarget;
  const readings = DAYS.map(({ day, date }, index) => {
    const electricity = building.electricity[index];
    return {
      day,
      date,
      electricity,
      emissions: Math.round(electricity * EMISSIONS_FACTOR * 10) / 10,
    };
  });
  const latest = readings.at(-1);
  const weeklyEmissions = readings.reduce((sum, reading) => sum + reading.emissions, 0);
  const amountOverTarget = latest.emissions - target;
  const overTarget = amountOverTarget > 0;
  const daysAboveTarget = readings.filter(({ emissions }) => emissions > target).length;
  const StatusIcon = overTarget ? TriangleAlert : CheckCircle2;

  const metrics = [
    { label: 'Latest electricity use', value: latest.electricity, unit: 'kWh', Icon: Zap },
    { label: 'Latest emissions estimate', value: latest.emissions, unit: 'kg CO₂e', Icon: Leaf },
    { label: 'Seven-day emissions estimate', value: weeklyEmissions, unit: 'kg CO₂e', Icon: Gauge },
  ];

  function changeTarget(value) {
    setTargets((current) => ({ ...current, [selectedBuilding]: value }));
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-semibold text-stone-950 sm:text-2xl">Campus energy and emissions</h2>
          <p className="mt-1 text-sm text-stone-600">Sample readings for 25 November to 1 December 2026</p>
        </div>
        <div className="w-full sm:w-64">
          <label htmlFor="ecotrack-building" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-stone-800">
            <Building2 className="size-4 text-stone-500" aria-hidden="true" />
            Campus building
          </label>
          <select
            id="ecotrack-building"
            value={selectedBuilding}
            onChange={(event) => setSelectedBuilding(event.target.value)}
            className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-950 outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
          >
            {Object.entries(BUILDINGS).map(([id, { name }]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {metrics.map(({ label, value, unit, Icon }) => (
          <dl key={label} className="rounded-2xl border border-stone-200 bg-white p-5">
            <dt className="flex items-center gap-2 text-sm font-medium text-stone-700">
              <Icon className="size-4 shrink-0 text-orange-700" aria-hidden="true" />
              {label}
            </dt>
            <dd className="mt-3 flex flex-wrap items-baseline gap-x-2 text-stone-950">
              <span className="text-3xl font-semibold tabular-nums">{number.format(value)}</span>
              <span className="text-sm font-medium text-stone-600">{unit}</span>
            </dd>
          </dl>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
          <figure aria-labelledby="ecotrack-trend" aria-describedby="ecotrack-trend-summary">
            <h3 id="ecotrack-trend" className="text-lg font-semibold text-stone-950">Daily emissions trend</h3>
            <p id="ecotrack-trend-summary" className="mt-1 text-sm text-stone-600">
              {building.name} exceeded the daily target on {daysAboveTarget} of 7 sample days.
            </p>

            <div aria-hidden="true" className="mt-6">
              <div className="mb-2 text-xs font-medium text-stone-600">kg CO₂e</div>
              <div className="flex h-40 gap-2 sm:h-48">
                <div className="flex w-7 shrink-0 flex-col justify-between text-right text-xs text-stone-600 tabular-nums">
                  <span>500</span>
                  <span>250</span>
                  <span>0</span>
                </div>
                <div className="relative min-w-0 flex-1 border-y border-stone-200">
                  <div className="absolute inset-x-0 top-1/2 border-t border-stone-100" />
                  <div
                    className="absolute inset-x-0 z-10 border-t-2 border-dashed border-orange-700"
                    style={{ bottom: `${(target / CHART_MAX) * 100}%` }}
                  />
                  <div className="relative grid h-full grid-cols-7 px-1 sm:px-2">
                    {readings.map(({ date, emissions }) => (
                      <div key={date} className="flex h-full items-end justify-center">
                        <div
                          className={`w-3/5 max-w-9 rounded-t-md ${emissions > target ? 'bg-orange-600' : 'bg-emerald-700'}`}
                          style={{ height: `${(emissions / CHART_MAX) * 100}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="ml-9 mt-2 grid grid-cols-7 px-1 text-center text-xs font-medium text-stone-600 sm:px-2">
                {readings.map(({ day, date }) => <span key={date}>{day}</span>)}
              </div>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-stone-700">
                <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-sm bg-emerald-700" />Within target</span>
                <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-sm bg-orange-600" />Above target</span>
                <span className="inline-flex items-center gap-2"><span className="w-4 border-t-2 border-dashed border-orange-700" />Daily target</span>
              </div>
            </div>

            <details className="mt-5 border-t border-stone-100 pt-3">
              <summary className="cursor-pointer rounded-sm text-sm font-semibold text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700">
                View daily readings
              </summary>
              <table className="mt-3 w-full text-sm">
                <caption className="sr-only">Daily electricity and estimated emissions for {building.name}</caption>
                <thead className="text-stone-600">
                  <tr>
                    <th scope="col" className="pb-2 text-left font-medium">Date</th>
                    <th scope="col" className="pb-2 text-right font-medium">kWh</th>
                    <th scope="col" className="pb-2 text-right font-medium">kg CO₂e</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-900 tabular-nums">
                  {readings.map(({ date, electricity, emissions }) => (
                    <tr key={date}>
                      <th scope="row" className="py-2 text-left font-medium">{date}</th>
                      <td className="py-2 text-right">{number.format(electricity)}</td>
                      <td className="py-2 text-right">{number.format(emissions)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </figure>
        </section>

        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5" aria-labelledby="ecotrack-target-title">
          <div>
            <h3 id="ecotrack-target-title" className="text-lg font-semibold text-stone-950">Daily emissions target</h3>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-1">
              <label htmlFor="ecotrack-target" className="text-sm font-medium text-stone-700">Target for {building.name}</label>
              <output htmlFor="ecotrack-target" className="text-sm font-semibold text-stone-950 tabular-nums">{target} kg CO₂e</output>
            </div>
            <input
              id="ecotrack-target"
              type="range"
              min={150}
              max={450}
              step={5}
              value={target}
              aria-valuetext={`${target} kilograms of carbon dioxide equivalent per day`}
              onChange={(event) => changeTarget(Number(event.target.value))}
              className="mt-2 h-7 w-full cursor-pointer accent-orange-700 focus-visible:outline-orange-700"
            />
            <button
              type="button"
              disabled={target === building.dailyTarget}
              onClick={() => changeTarget(building.dailyTarget)}
              className="mt-1 rounded-sm text-sm font-medium text-orange-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 disabled:cursor-default disabled:text-stone-500 disabled:no-underline"
            >
              Reset target
            </button>
          </div>

          <div
            role="status"
            className={`rounded-xl border p-3.5 ${overTarget ? 'border-orange-200 bg-orange-50 text-orange-950' : 'border-emerald-100 bg-emerald-50 text-emerald-950'}`}
          >
            <p className="flex items-center gap-2 text-sm font-semibold">
              <StatusIcon className="size-4 shrink-0" aria-hidden="true" />
              {overTarget ? 'Latest reading above target' : 'Latest reading within target'}
            </p>
            <p className="mt-1.5 text-sm">
              {number.format(latest.emissions)} kg CO₂e on {latest.date}.{' '}
              {amountOverTarget === 0
                ? 'The reading matches the target.'
                : `${number.format(Math.abs(amountOverTarget))} kg CO₂e ${overTarget ? 'above' : 'below'} target.`}
            </p>
          </div>
        </section>
      </div>

      <p className="text-sm text-stone-600">
        These fictional meter readings use a sample conversion factor of {EMISSIONS_FACTOR} kg CO₂e per kWh.
      </p>
    </div>
  );
}
