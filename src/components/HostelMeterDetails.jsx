import { useState } from 'react';
import { BarChart3, Building2, Droplets, X, Zap } from 'lucide-react';

const sampleFloors = [
  { name: 'Floor 1', units: [{ number: '102', usage: [5, 6, 4] }, { number: '106', usage: [6, 7, 5] }] },
  { name: 'Floor 2', units: [{ number: '204', usage: [7, 9, 6] }, { number: '208', usage: [4, 5, 7] }] },
];

const selectClass = 'mt-1.5 block w-full rounded border border-[#c7a747] bg-[#2d210f] hover:border-amber-200 px-3 py-2.5 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200';

export default function HostelMeterDetails({ dialogRef, onClose }) {
  const [floorName, setFloorName] = useState(sampleFloors[1].name);
  const [unitNumber, setUnitNumber] = useState(sampleFloors[1].units[0].number);
  const floor = sampleFloors.find(({ name }) => name === floorName);
  const unit = floor.units.find(({ number }) => number === unitNumber) ?? floor.units[0];
  const maxUsage = Math.max(...unit.usage);

  return (
    <dialog
      ref={dialogRef}
      id="hostel-meter-details"
      aria-labelledby="hostel-meter-title"
      aria-describedby="hostel-meter-source"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current.close();
      }}
      className="hostel-meter-dialog fixed inset-0 m-auto max-h-[85dvh] w-11/12 max-w-[53rem] overflow-auto overscroll-contain rounded-sm border border-[#d6b44f] bg-[#33240f] text-[#fff4d7] shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <style>{`
        @keyframes hostel-meter-enter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes hostel-meter-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @media (prefers-reduced-motion: no-preference) {
          .hostel-meter-dialog[open] { animation: hostel-meter-enter 280ms ease-out both; }
          .hostel-meter-dialog[open] .hostel-meter-card { animation: hostel-meter-enter 360ms ease-out 85ms both; }
          .hostel-meter-dialog[open] .hostel-meter-card + .hostel-meter-card { animation-delay: 145ms; }
          .hostel-meter-dialog[open] .hostel-meter-chart { animation: hostel-meter-enter 360ms ease-out 195ms both; }
          .hostel-meter-dialog[open] .hostel-usage-bar { animation: hostel-meter-fill 480ms cubic-bezier(.22,1,.36,1) 190ms both; }
        }
      `}</style>
      <div className="bg-gradient-to-br from-[#4a3513] to-[#2d200d] p-5 sm:p-8">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p id="hostel-meter-source" className="flex items-center gap-2 text-sm font-medium text-amber-200">
              <Building2 aria-hidden="true" className="h-4 w-4" /> Hostel B · Sample data
            </p>
            <h2 id="hostel-meter-title" className="mt-3 border-l-4 border-amber-400 pl-3 text-3xl font-bold tracking-tight sm:text-4xl">Explore Hostel B</h2>
          </div>
          <button type="button" autoFocus aria-label="Close meter details" onClick={() => dialogRef.current.close()}
            className="rounded-sm border border-amber-300/70 p-2 text-amber-200 transition-colors hover:bg-amber-300 hover:text-amber-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </header>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="text-sm text-white/85">
            Floor
            <select value={floor.name} onChange={(event) => {
              const nextFloor = sampleFloors.find(({ name }) => name === event.target.value);
              setFloorName(nextFloor.name);
              setUnitNumber(nextFloor.units[0].number);
            }} className={selectClass}>
              {sampleFloors.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className="text-sm text-white/85">
            Unit
            <select value={unit.number} onChange={(event) => setUnitNumber(event.target.value)} className={selectClass}>
              {floor.units.map(({ number }) => <option key={number} value={number}>Unit {number}</option>)}
            </select>
          </label>
        </div>

        <div aria-live="polite" className="mt-4 grid gap-3 sm:grid-cols-2">
          <MeterCard icon={Zap} title="Electricity meter" code={`HB-E${unit.number} · kWh`} scope={`Serves Unit ${unit.number}`} />
          <MeterCard icon={Droplets} title="Main water inlet" code="HB-W01 · L" scope="Serves the whole hostel" />
        </div>

        <figure className="hostel-meter-chart mt-4 rounded-sm border border-amber-300 bg-[#fff1cf] p-4 text-[#2c1b09] sm:p-5">
          <figcaption className="flex items-center gap-3 text-base font-bold sm:text-xl"><BarChart3 aria-hidden="true" className="shrink-0 border-r border-amber-400 pr-2 text-amber-700" size={30} />Unit {unit.number} · Daily electricity use</figcaption>
          <ul key={unit.number} className="mt-4 space-y-3" aria-live="polite">
            {unit.usage.map((value, index) => (
              <li key={index} className="grid grid-cols-[3rem_1fr_3.25rem] items-center gap-2 text-sm font-semibold tabular-nums">
                <span>{['Mon', 'Tue', 'Wed'][index]}</span>
                <span className="h-3.5 overflow-hidden rounded-full bg-[#e7d8b6]" aria-hidden="true">
                  <span className="hostel-usage-bar block h-full origin-left rounded-full bg-gradient-to-r from-[#e29a00] to-[#f0b900]" style={{ width: value / maxUsage * 100 + '%' }} />
                </span>
                <span className="text-right">{value} kWh</span>
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </dialog>
  );
}

function MeterCard({ icon: Icon, title, code, scope }) {
  return (
    <section className="hostel-meter-card relative isolate flex items-center gap-4 overflow-hidden rounded-sm border border-amber-300 bg-gradient-to-br from-[#fff2d1] to-[#ffe7aa] p-4 text-[#2c1b09] hover:border-amber-500 hover:shadow-[0_0_20px_#fbbf2445] motion-safe:transition-shadow sm:px-5">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -right-10 -z-10 h-20 w-64 -rotate-12 rounded-[50%] bg-amber-400/55 ring-8 ring-amber-300/40" />
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#ffda76]">
        <Icon aria-hidden="true" size={25} />
      </span>
      <div className="border-l border-amber-500/65 pl-3">
        <h3 className="text-base font-bold sm:text-lg">{title}</h3>
        <p className="text-sm font-medium">{code}</p>
        <p className="text-sm">{scope}</p>
      </div>
    </section>
  );
}
