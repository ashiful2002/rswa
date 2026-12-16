import { Link } from "react-router-dom";
import { BookOpen, Calendar, MapPin, User } from "lucide-react";

const NotablePersonalityCard = ({ person }) => {
  const targetId = person._id || person.id;

  return (
    <Link
      to={`/notable-personalities/${targetId}`}
      state={{ person }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white no-underline shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl"
    >
      {/* Portrait Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950">
        {person.image ? (
          <img
            src={person.image}
            alt={person.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
              <User className="h-10 w-10" />
            </div>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent p-4 pt-10">
          <h3 className="text-lg font-bold text-white">{person.name}</h3>
          <p className="mt-0.5 text-xs font-medium text-emerald-300">
            {person.title}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3.5 p-4 sm:gap-4 sm:p-6">
        {/* Meta Info */}
        <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300">
          {person.lifespan && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:!bg-slate-800">
              <Calendar className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              {person.lifespan}
            </span>
          )}
          {person.birthplace && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:!bg-slate-800">
              <MapPin className="h-3 w-3 text-rose-500" />
              {person.birthplace}
            </span>
          )}
        </div>

        <p className="mb-0 line-clamp-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
          {person.summary}
        </p>

        {/* Read More CTA */}
        <div className="mt-auto border-t border-slate-200/70 pt-3.5 dark:border-slate-800">
          <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white dark:border-emerald-500/30 dark:!bg-emerald-500/15 dark:text-emerald-300 dark:group-hover:bg-emerald-600 dark:group-hover:text-white">
            <BookOpen className="h-3.5 w-3.5" />
            <span>বিস্তারিত পড়ুন →</span>
          </span>
        </div>
      </div>
    </Link>
  );
};

export default NotablePersonalityCard;
