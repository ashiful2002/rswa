import {
  Calendar,
  MapPin,
  Clock,
  Trophy,
  Gift,
  Users,
  Flag,
} from "lucide-react";

const MarathonEventHeader = ({
  registrationFee,
  maleRemaining,
  maleSlotLimit,
  femaleRemaining,
  femaleSlotLimit,
}) => {
  return (
    <div className="mb-6 rounded-3xl border border-slate-200/70 bg-white/75 p-6 shadow-sm backdrop-blur-md dark:border-slate-800/60 dark:!bg-slate-900/65 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          Season 02 • 2026–27 Executive Committee
        </span>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
          Fee: {registrationFee}৳
        </span>
      </div>

      <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
        Victory Day Mini Marathon 2026 | Season 02
      </h1>
      <p className="mt-1 text-sm font-semibold italic text-emerald-700 dark:text-emerald-400">
        &ldquo;বিজয়ের উচ্ছ্বাসে, দৌড়ের ছন্দে, এগিয়ে চলার প্রত্যয়ে।&rdquo;
      </p>

      <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>Event Date: 18 December 2026</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-rose-500" />
          <span>Location: Tura Road, Rowmari</span>
        </div>
      </div>

      {/* Race Categories & Live Slot Counters */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/15 bg-emerald-50/50 p-4 dark:border-emerald-500/15 dark:bg-emerald-950/25">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              5 KM (Male)
            </h2>
            <span className="shadow-2xs rounded-full px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:!bg-slate-800 dark:text-emerald-300">
              {maleRemaining} / {maleSlotLimit} left
            </span>
          </div>
          <ul className="mb-0 mt-2 list-none space-y-1.5 pl-0 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>Starting Time: 6:30 AM</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Flag className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>Starting Point: Bholamor (Shapla Chattar), Rowmari</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>No cut-off time • Slot: {maleSlotLimit} Participants</span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-500/15 bg-rose-50/50 p-4 dark:border-rose-500/15 dark:bg-rose-950/25">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              2 KM (Female)
            </h2>
            <span className="shadow-2xs rounded-full px-2.5 py-0.5 text-[11px] font-bold text-rose-600 dark:!bg-slate-800 dark:text-rose-300">
              {femaleRemaining} / {femaleSlotLimit} left
            </span>
          </div>
          <ul className="mb-0 mt-2 list-none space-y-1.5 pl-0 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-rose-500" />
              <span>Starting Time: 6:45 AM</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Flag className="h-3.5 w-3.5 shrink-0 text-rose-500" />
              <span>Starting Point: Bholamor (Shapla Chattar), Rowmari</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-rose-500" />
              <span>
                No cut-off time • Slot: {femaleSlotLimit} Participants
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Prizes & Perks */}
      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200/60 pt-4 text-xs text-slate-600 dark:border-slate-800/60 dark:text-slate-300 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
            <Trophy className="h-4 w-4 text-amber-500" />
            Podium Prizes
          </h3>
          <ul className="mb-0 list-disc space-y-1.5 pl-4">
            <li>
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                5 KM (Male):
              </strong>{" "}
              Top 3 finishers will receive winner prizes and special gifts.
            </li>
            <li>
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                2 KM (Female):
              </strong>{" "}
              Top 3 finishers will receive winner prizes and special gifts.
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
            <Gift className="h-4 w-4 text-emerald-600" />
            What Every Runner Will Receive
          </h3>
          <ul className="mb-0 grid list-disc grid-cols-2 gap-x-4 gap-y-1.5 pl-4">
            <li>Finisher Medal</li>
            <li>Official Event T-shirt</li>
            <li>Race Bib</li>
            <li>E-Certificate</li>
            <li>Hydration &amp; Medical Support</li>
            <li>Post-Race Refreshments</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MarathonEventHeader;
