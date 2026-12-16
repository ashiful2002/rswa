import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  MapPin,
  Share2,
  User,
} from "lucide-react";
import SEO from "../../Components/shared/SEO";
import { API_ENDPOINTS } from "../../config/api";
import {
  NOTABLE_PERSONALITIES,
  findPersonalityByIdOrSlug,
} from "../../data/notablePersonalities";

const NotablePersonalityDetails = () => {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const initialPerson = location.state?.person || null;

  const [person, setPerson] = useState(
    () => initialPerson || findPersonalityByIdOrSlug(idOrSlug),
  );
  const [otherPersonalities, setOtherPersonalities] = useState([]);
  const [loading, setLoading] = useState(
    !initialPerson && !findPersonalityByIdOrSlug(idOrSlug),
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [idOrSlug]);

  useEffect(() => {
    if (!idOrSlug) return;
    let isMounted = true;

    const fallbackLocal = findPersonalityByIdOrSlug(idOrSlug);
    if (
      initialPerson &&
      (String(initialPerson._id || initialPerson.id) === idOrSlug ||
        initialPerson.slug === idOrSlug)
    ) {
      setPerson(initialPerson);
      setLoading(false);
    } else if (fallbackLocal) {
      setPerson(fallbackLocal);
      setLoading(false);
    } else {
      setLoading(true);
    }

    axios
      .get(`${API_ENDPOINTS.NOTABLE_PERSONALITIES}/${idOrSlug}`)
      .then((res) => {
        if (!isMounted) return;
        if (res.data?.data) {
          setPerson(res.data.data);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        if (!fallbackLocal && !initialPerson) {
          setPerson(null);
        }
        setLoading(false);
      });

    axios
      .get(`${API_ENDPOINTS.NOTABLE_PERSONALITIES}/home`)
      .then((res) => {
        if (!isMounted) return;
        const list = res.data?.data || [];
        setOtherPersonalities(list.length > 0 ? list : NOTABLE_PERSONALITIES);
      })
      .catch(() => {
        if (!isMounted) return;
        setOtherPersonalities(NOTABLE_PERSONALITIES);
      });

    return () => {
      isMounted = false;
    };
  }, [idOrSlug, initialPerson]);

  const handleShare = async () => {
    if (!person) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${person.name} — ${person.title}`,
          text: person.summary,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-3 py-6 dark:bg-slate-950 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-4xl space-y-5">
          <div className="h-10 w-32 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-80 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-64 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="min-h-[70vh] bg-slate-50 px-3 py-10 dark:bg-slate-950 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
            <User className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            তথ্য পাওয়া যায়নি
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            আপনি যে ব্যক্তিত্বের জীবনী খুঁজছেন তা পাওয়া যায়নি।
          </p>
          <Link
            to="/notable-personalities"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white no-underline transition-colors hover:bg-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>সকল জীবনী দেখুন</span>
          </Link>
        </div>
      </div>
    );
  }

  const currentId = String(person._id || person.id);
  const related = otherPersonalities.filter(
    (item) => String(item._id || item.id) !== currentId,
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-12 pt-4 transition-colors duration-200 dark:bg-slate-950 sm:pb-16 sm:pt-8">
      <SEO
        title={`${person.name} | রৌমারী বিখ্যাত ব্যাক্তিগণ | RSWA`}
        description={person.summary}
        keywords={`${person.name}, ${person.title}, রৌমারী, কুড়িগ্রাম, RSWA`}
        canonicalPath={`/notable-personalities/${currentId}`}
      />

      <div className="mx-auto max-w-4xl space-y-5 px-3 sm:space-y-7 sm:px-6">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              window.history.length > 1
                ? navigate(-1)
                : navigate("/notable-personalities")
            }
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-emerald-300 dark:hover:!bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>ফিরে যান</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-200 dark:hover:!bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>লিংক কপি হয়েছে</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>শেয়ার</span>
              </>
            )}
          </button>
        </div>

        {/* Main Blog / Biography Article */}
        <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl">
          {/* Hero Section */}
          <div className="grid grid-cols-1 border-b border-slate-200/80 dark:border-slate-800 md:grid-cols-12">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950 md:col-span-5 md:aspect-auto md:min-h-[300px]">
              {person.image ? (
                <img
                  src={person.image}
                  alt={person.name}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full min-h-[220px] w-full items-center justify-center bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                    <User className="h-10 w-10" />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center p-4 sm:p-6 md:col-span-7 md:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{person.category || "রৌমারী বিখ্যাত ব্যাক্তিগণ"}</span>
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-3xl">
                {person.name}
              </h1>
              <p className="mt-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 sm:text-base">
                {person.title}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
                {person.lifespan && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 dark:!bg-slate-800">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{person.lifespan}</span>
                  </span>
                )}
                {person.birthplace && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 dark:!bg-slate-800">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                    <span>{person.birthplace}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Article Body */}
          <div className="space-y-6 p-4 sm:p-6 md:p-8">
            <div className="rounded-2xl border-l-4 border-emerald-500 bg-emerald-50/60 p-4 text-sm font-medium leading-relaxed text-slate-800 dark:bg-emerald-950/25 dark:text-slate-200 sm:text-base">
              {person.summary}
            </div>

            {person.fullBio && person.fullBio.length > 0 && (
              <div className="space-y-4 text-[15px] leading-[1.85] text-slate-700 dark:text-slate-300 sm:text-base sm:leading-relaxed">
                {person.fullBio.map((para, index) => (
                  <p key={index} className="mb-0">
                    {para}
                  </p>
                ))}
              </div>
            )}

            {person.contributions && person.contributions.length > 0 && (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:!bg-slate-800/50 sm:p-5">
                <h2 className="mb-3.5 text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  মূল তথ্য ও অবদান
                </h2>
                <ul className="mb-0 space-y-3 pl-0 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {person.contributions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {item.label}:
                        </strong>{" "}
                        {item.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {person.books && person.books.length > 0 && (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-50/50 p-4 dark:border-emerald-500/20 dark:!bg-emerald-950/25 sm:p-5">
                <h2 className="mb-3 text-sm font-bold text-emerald-800 dark:text-emerald-300 sm:text-base">
                  রচিত মূল্যবান গ্রন্থসমূহ
                </h2>
                <ol className="mb-0 list-inside list-decimal space-y-1.5 pl-0 text-sm font-medium text-slate-700 dark:text-slate-200">
                  {person.books.map((book, idx) => (
                    <li key={idx}>{book}</li>
                  ))}
                </ol>
              </div>
            )}

            {person.source && (
              <p className="mb-0 border-t border-slate-200/70 pt-4 text-xs italic leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {person.source}
              </p>
            )}
          </div>
        </article>

        {/* Other Notable Personalities */}
        {related.length > 0 && (
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                আরও পড়ুন
              </h2>
              <Link
                to="/notable-personalities"
                className="text-xs font-semibold text-emerald-700 no-underline hover:underline dark:text-emerald-400"
              >
                সবগুলো দেখুন →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {related.slice(0, 2).map((other) => {
                const otherId = other._id || other.id;
                return (
                  <Link
                    key={otherId}
                    to={`/notable-personalities/${otherId}`}
                    state={{ person: other }}
                    className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3 no-underline shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md dark:border-slate-800 dark:!bg-slate-900"
                  >
                    {other.image ? (
                      <img
                        src={other.image}
                        alt={other.name}
                        loading="lazy"
                        className="h-16 w-16 shrink-0 rounded-xl object-cover object-top sm:h-20 sm:w-20"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-emerald-300 sm:h-20 sm:w-20">
                        <User className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400 sm:text-base">
                        {other.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                        {other.title}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default NotablePersonalityDetails;
