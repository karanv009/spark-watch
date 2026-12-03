import { useState } from 'react';
import { Building2, Droplets, X, Zap } from 'lucide-react';

const sampleFloors = [
  { name: 'Floor 1', units: [{ number: '102', usage: [5, 6, 4] }, { number: '106', usage: [6, 7, 5] }] },
  { name: 'Floor 2', units: [{ number: '204', usage: [7, 9, 6] }, { number: '208', usage: [4, 5, 7] }] },
];

const selectClass = 'mt-1.5 block w-full rounded-xl border border-amber-200/25 bg-[#29251d] px-3 py-2.5 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200';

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
      className="fixed inset-0 m-auto max-h-[85dvh] w-11/12 max-w-3xl overflow-auto overscroll-contain rounded-3xl border border-amber-200/35 bg-[#211d16] text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="bg-gradient-to-br from-[#423624] to-[#211d16] p-5 sm:p-8">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p id="hostel-meter-source" className="flex items-center gap-2 text-sm font-medium text-amber-200">
              <Building2 aria-hidden="true" className="h-4 w-4" /> Hostel B · Sample data
            </p>
            <h2 id="hostel-meter-title" className="mt-2 font-serif text-3xl sm:text-4xl">Explore Hostel B</h2>
          </div>
          <button type="button" autoFocus aria-label="Close meter details" onClick={() => dialogRef.current.close()}
            className="rounded-full border border-amber-200/30 p-2 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200">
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
          <section className="rounded-2xl border border-amber-200/20 bg-black/20 p-4">
            <h3 className="flex items-center gap-2 font-semibold"><Zap aria-hidden="true" className="h-4 w-4 text-amber-300" /> Electricity meter</h3>
            <p className="mt-1 text-sm text-white/85">HB-E{unit.number} · kWh</p>
            <p className="mt-1 text-sm text-white/75">Serves Unit {unit.number}</p>
          </section>
          <section className="rounded-2xl border border-sky-200/20 bg-black/20 p-4">
            <h3 className="flex items-center gap-2 font-semibold"><Droplets aria-hidden="true" className="h-4 w-4 text-sky-300" /> Main water inlet</h3>
            <p className="mt-1 text-sm text-white/85">HB-W01 · L</p>
            <p className="mt-1 text-sm text-white/75">Serves the whole hostel</p>
          </section>
        </div>

        <figure className="mt-4 rounded-2xl border border-amber-200/20 bg-black/20 p-4">
          <figcaption className="text-sm font-semibold">Unit {unit.number} · Daily electricity use</figcaption>
          <ul className="mt-3 space-y-2" aria-live="polite">
            {unit.usage.map((value, index) => (
              <li key={index} className="grid grid-cols-[3rem_1fr_3.25rem] items-center gap-2 text-sm tabular-nums">
                <span>{['Mon', 'Tue', 'Wed'][index]}</span>
                <span className="h-2 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                  <span className="block h-full rounded-full bg-amber-300" style={{ width: value / maxUsage * 100 + '%' }} />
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
