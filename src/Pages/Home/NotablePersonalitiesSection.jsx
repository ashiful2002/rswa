import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { ArrowRight } from "lucide-react";
import Section from "../../Components/shared/Section";
import NotablePersonalityCard from "../../Components/Home/NotablePersonalityCard";
import { API_ENDPOINTS } from "../../config/api";
import { NOTABLE_PERSONALITIES } from "../../data/notablePersonalities";

const NotablePersonalitiesSection = () => {
  const { data: apiPersonalities, isLoading } = useQuery({
    queryKey: ["notablePersonalitiesHome"],
    queryFn: async () => {
      const res = await axios.get(`${API_ENDPOINTS.NOTABLE_PERSONALITIES}/home`);
      return res?.data?.data || [];
    },
    staleTime: 60 * 1000,
  });

  const personalities =
    Array.isArray(apiPersonalities) && apiPersonalities.length > 0
      ? apiPersonalities.slice(0, 3)
      : NOTABLE_PERSONALITIES.slice(0, 3);

  useEffect(() => {
    const schemaId = "rswa-notable-personalities-schema";
    let scriptEl = document.getElementById(schemaId);
    if (!scriptEl) {
      scriptEl = document.createElement("script");
      scriptEl.id = schemaId;
      scriptEl.type = "application/ld+json";
      document.head.appendChild(scriptEl);
    }

    scriptEl.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "রৌমারী বিখ্যাত ব্যাক্তিগণ | Notable Personalities of Rowmari",
      itemListElement: personalities.map((person, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Person",
          name: person.name,
          jobTitle: person.title,
          description: person.summary,
          birthPlace: {
            "@type": "Place",
            name: person.birthplace,
          },
        },
      })),
    });

    return () => {
      const existing = document.getElementById(schemaId);
      if (existing) existing.remove();
    };
  }, [personalities]);

  return (
    <Section className="!pb-8 !pt-4 sm:!pb-10 sm:!pt-6">
      <div className="mb-8 text-center sm:mb-10">
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl md:text-4xl">
          রৌমারী বিখ্যাত ব্যাক্তিগণ
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400 md:text-base">
          রৌমারীর মাটি ও মানুষের গর্ব — যাঁদের ত্যাগ, শিক্ষা ও অবদানে আলোকিত
          আমাদের জনপদ।
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {personalities.map((person) => (
            <NotablePersonalityCard
              key={person._id || person.id}
              person={person}
            />
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-center sm:mt-10">
        <Link
          to="/notable-personalities"
          className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-600 px-6 py-3 text-sm font-semibold text-white no-underline shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md"
        >
          <span>সবগুলো দেখুন</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </Section>
  );
};

export default NotablePersonalitiesSection;
