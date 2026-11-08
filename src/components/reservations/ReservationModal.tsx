import { useState } from "react";
import type { Equipment } from "../../data/equipment";
import { Button, ModalShell, Status, Icon } from "../ui";
import GdprConsentModal from "./GdprConsentModal";

interface ReservationModalProps {
  item: Equipment;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ReservationModal({ item, onClose, onConfirm }: ReservationModalProps) {
  const [step, setStep] = useState<"booking" | "agreement">("booking");
  const [day, setDay] = useState(18);
  const [unit, setUnit] = useState<"hours" | "days">("hours");
  const [duration, setDuration] = useState(2);
  const [startTime, setStartTime] = useState("09:00");
  const maxHours = Math.max(1, Math.min(8, 18 - Number(startTime.slice(0, 2))));
  const endHour = String(Number(startTime.slice(0, 2)) + duration).padStart(2, "0");
  const selectedPeriod = unit === "hours" ? `Nov ${day}, ${startTime}–${endHour}:00` : `Nov ${day}–${day + duration - 1}, 2026`;

  function changeUnit(value: "hours" | "days") {
    setUnit(value);
    setDuration(value === "hours" ? 2 : 1);
  }

  if (step === "agreement") {
    return <GdprConsentModal item={item} selectedPeriod={selectedPeriod} onClose={onClose} onBack={() => setStep("booking")} onConfirm={onConfirm} />;
  }

  return (
    <ModalShell title={item.name} eyebrow={`${item.category} · ${item.assetId}`} onClose={onClose} wide>
      <div className="grid md:grid-cols-[.9fr_1.1fr]">
        <div className="p-6">
          <img src={item.image} alt={item.name} className="aspect-4/3 w-full rounded-2xl object-cover" />
          <div className="mt-5 flex items-center justify-between"><Status value={item.status} /><p className="text-sm font-bold text-slate-700">Maximum {item.maxBookingDays} days</p></div>
          <p className="mt-5 text-sm leading-6 text-slate-500">Professional university equipment supplied with case, charger, and verified accessories. Pickup requires your university ID.</p>
        </div>
        <div className="border-l border-slate-100 p-6">
          <h3 className="font-bold text-slate-950">Choose a start date</h3>
          <p className="mt-1 text-xs text-slate-500">November 2026 · Live availability</p>
          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs">
            {["M", "T", "W", "T", "F", "S", "S"].map((weekday, index) => <span key={`${weekday}-${index}`} className="py-2 font-bold text-slate-400">{weekday}</span>)}
            {Array.from({ length: 35 }, (_, index) => {
              const value = index - 5;
              const unavailable = [12, 13, 19].includes(value);
              const outsideMonth = value < 1 || value > 30;
              return <button key={index} disabled={outsideMonth || unavailable} onClick={() => setDay(value)} className={`aspect-square rounded-lg ${outsideMonth ? "invisible" : unavailable ? "bg-slate-50 text-slate-300 line-through" : day === value ? "bg-teal-700 font-bold text-white" : "text-slate-700 hover:bg-teal-50"}`}>{outsideMonth ? "" : value}</button>;
            })}
          </div>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Booking length</p>
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              {(["hours", "days"] as const).map((value) => <button key={value} onClick={() => changeUnit(value)} className={`rounded-lg py-2 text-sm font-semibold ${unit === value ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}>{value === "hours" ? "A few hours" : "Full days"}</button>)}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {unit === "hours" && <label className="text-xs font-semibold text-slate-600">Pickup time<select value={startTime} onChange={(event) => setStartTime(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-normal"><option>09:00</option><option>10:00</option><option>12:00</option><option>14:00</option></select></label>}
              <label className={`text-xs font-semibold text-slate-600 ${unit === "days" ? "col-span-2" : ""}`}>Duration<select value={duration} onChange={(event) => setDuration(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-normal">{Array.from({ length: unit === "hours" ? maxHours : item.maxBookingDays }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {unit === "hours" ? (index ? "hours" : "hour") : (index ? "days" : "day")}</option>)}</select></label>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-teal-50 p-4"><div className="flex justify-between gap-3 text-sm"><span className="text-slate-600">Selected period</span><b>{selectedPeriod}</b></div><p className="mt-1 text-xs text-teal-800">You can book less than the {item.maxBookingDays}-day maximum.</p></div>
          <Button className="mt-5 w-full" onClick={() => setStep("agreement")}>Continue to agreement <Icon name="arrow" /></Button>
        </div>
      </div>
    </ModalShell>
  );
}
