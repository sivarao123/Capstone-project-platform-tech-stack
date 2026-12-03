'use client';

import { useState } from 'react';
import { ArrowDownUp, ArrowRight, Building2, Footprints, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const locations = {
  entrance: { name: 'Main entrance', floor: 1 },
  courtyard: { name: 'Courtyard', floor: 1 },
  lobby: { name: 'Library lobby', floor: 1 },
  auditorium: { name: 'Auditorium', floor: 1 },
  liftGround: { name: 'Ground-floor elevator', floor: 1 },
  liftUpper: { name: 'Second-floor elevator', floor: 2 },
  landing: { name: 'Upper hall', floor: 2 },
  lab: { name: 'Engineering lab', floor: 2 },
  reading: { name: 'Reading room', floor: 2 },
};

// Each corridor works in both directions. Distances are illustrative metres.
const connections = [
  { from: 'entrance', to: 'courtyard', metres: 24 },
  { from: 'courtyard', to: 'lobby', metres: 30 },
  { from: 'courtyard', to: 'auditorium', metres: 40 },
  { from: 'auditorium', to: 'lobby', metres: 35 },
  { from: 'lobby', to: 'landing', metres: 26, type: 'stairs' },
  { from: 'lobby', to: 'liftGround', metres: 22 },
  { from: 'liftGround', to: 'liftUpper', metres: 0, type: 'elevator' },
  { from: 'liftUpper', to: 'landing', metres: 20 },
  { from: 'landing', to: 'lab', metres: 14 },
  { from: 'landing', to: 'reading', metres: 18 },
];

function findRoute(start, destination, stepFree) {
  const remaining = new Set(Object.keys(locations));
  const distances = { [start]: 0 };
  const previous = {};

  while (remaining.size) {
    // Dijkstra's algorithm settles the remaining stop with the shortest known distance.
    const current = [...remaining].sort((a, b) => (distances[a] ?? Infinity) - (distances[b] ?? Infinity))[0];
    if (distances[current] === undefined || current === destination) break;
    remaining.delete(current);

    for (const connection of connections) {
      if (stepFree && connection.type === 'stairs') continue;
      const next = connection.from === current ? connection.to : connection.to === current ? connection.from : null;
      if (!remaining.has(next)) continue;
      const metres = distances[current] + connection.metres;
      if (metres < (distances[next] ?? Infinity)) {
        distances[next] = metres;
        previous[next] = { from: current, to: next, type: connection.type };
      }
    }
  }

  if (distances[destination] === undefined) return null;
  const steps = [];
  for (let stop = destination; stop !== start; stop = previous[stop].from) {
    steps.unshift(previous[stop]);
  }
  return { metres: distances[destination], steps, stops: [start, ...steps.map((step) => step.to)] };
}

function direction({ to, type }) {
  const { name, floor } = locations[to];
  if (type === 'stairs') return `Take the stairs to Floor ${floor}, then continue to ${name}.`;
  if (type === 'elevator') return `Take the elevator to Floor ${floor}.`;
  return `Walk to ${name}.`;
}

function LocationSelect({ label, value, onChange }) {
  return (
    <label className="block min-w-0 text-sm font-semibold text-stone-900">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-normal text-stone-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700">
        {Object.entries(locations).map(([id, location]) => (
          <option key={id} value={id}>{location.name} (Floor {location.floor})</option>
        ))}
      </select>
    </label>
  );
}

export default function SmartCampusDemo() {
  const [start, setStart] = useState('entrance');
  const [destination, setDestination] = useState('lab');
  const [stepFree, setStepFree] = useState(false);
  const route = findRoute(start, destination, stepFree);

  function reverseRoute() {
    setStart(destination);
    setDestination(start);
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(19rem,1fr)_minmax(0,1.25fr)]">
      <section aria-labelledby="campus-planner" className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 id="campus-planner" className="text-lg font-semibold text-stone-950">Plan your route</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end">
          <LocationSelect label="Starting point" value={start} onChange={setStart} />
          <Button type="button" variant="outline" size="md" className="min-h-11 w-fit" onClick={reverseRoute} aria-label="Swap starting point and destination">
            <ArrowDownUp className="size-4 sm:rotate-90" aria-hidden="true" /> <span className="sm:sr-only">Swap</span>
          </Button>
          <LocationSelect label="Destination" value={destination} onChange={setDestination} />
        </div>

        <label className="mt-4 flex min-h-11 items-center gap-3 rounded-xl bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-950">
          <input type="checkbox" checked={stepFree} onChange={(event) => setStepFree(event.target.checked)} className="size-4 accent-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700" />
          Prefer a step-free route
        </label>

        <div className="mt-5 border-t border-stone-200 pt-5">
          <div role="status" className="flex items-baseline gap-2 text-sm text-stone-700">
            <Footprints className="size-4 self-center text-orange-800" aria-hidden="true" />
            {route ? <><strong className="text-lg tabular-nums text-stone-950">{route.metres} m</strong> · {stepFree ? 'Step-free route' : 'Shortest route'}</> : 'No route available'}
          </div>
          {route?.steps.length > 0 && (
            <ol aria-label="Route directions" className="mt-4 space-y-3">
              {route.steps.map((step, index) => (
                <li key={step.to} className="flex items-start gap-3 text-sm leading-6 text-stone-800">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-stone-100 text-xs font-semibold tabular-nums text-stone-800" aria-hidden="true">{index + 1}</span>
                  <span>{direction(step)}</span>
                </li>
              ))}
            </ol>
          )}
          {start === destination && <p className="mt-3 text-sm text-stone-700">You’re already at your destination.</p>}
        </div>
      </section>

      <section aria-labelledby="campus-map" className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Building2 className="size-5 text-orange-800" aria-hidden="true" />
          <h2 id="campus-map" className="text-lg font-semibold text-stone-950">Campus route map</h2>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">Sample floor plans. Numbered stops show the route order.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[1, 2].map((floor) => (
            <div key={floor} className="rounded-2xl border border-stone-200 bg-stone-50 p-3 sm:p-4">
              <h3 className="text-sm font-semibold text-stone-900">Floor {floor}</h3>
              <ul className="mt-3 grid gap-2">
                {Object.entries(locations).filter(([, location]) => location.floor === floor).map(([id, location]) => {
                  const index = route?.stops.indexOf(id) ?? -1;
                  return (
                    <li key={id} className={cn('flex min-h-11 items-center gap-2 rounded-lg border px-2.5 py-2 text-sm leading-snug', index >= 0 ? 'border-orange-300 bg-orange-100 text-orange-950' : 'border-stone-200 bg-white text-stone-700')}>
                      {index >= 0 ? (
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-orange-800 text-xs font-semibold text-white" aria-label={`Stop ${index + 1}`}>{index + 1}</span>
                      ) : <MapPin className="size-4 shrink-0 text-stone-500" aria-hidden="true" />}
                      {location.name}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm leading-relaxed text-stone-700">
          <ArrowRight className="size-4 shrink-0 text-orange-800" aria-hidden="true" /> The step-free option uses the elevator for floor changes.
        </p>
      </section>
    </div>
  );
}
