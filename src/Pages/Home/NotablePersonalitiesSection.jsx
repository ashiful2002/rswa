import React, { useEffect, useState } from "react";
import Section from "../../Components/shared/Section";
import { Award, BookOpen, Calendar, MapPin, User, X } from "lucide-react";
import rostomAliDewanImg from "../../assets/rostom-ali-dewan.jpg";
import professorImanAliImg from "../../assets/professor-iman-ali.jpg";
import kishmatAliMasterImg from "../../assets/kishmat-ali-master.jpg";

// Update this array anytime to customize each personality card
const NOTABLE_PERSONALITIES = [
  {
    id: 1,
    name: "রোস্তম আলী দেওয়ান",
    title: "ভাষা সৈনিক, বীর মুক্তিযোদ্ধা, শিক্ষক ও খেলোয়াড়",
    lifespan: "৬ নভেম্বর ১৯৩৭ – ২৫ জুন ২০১১",
    birthplace: "চাক্তাবাড়ী, রৌমারী, কুড়িগ্রাম",
    image: rostomAliDewanImg,
    summary:
      "রোস্তম আলী দেওয়ান ছিলেন কুড়িগ্রামের রৌমারী উপজেলার ১৯৫২ সালের ভাষা আন্দোলনের লড়াকু সৈনিক, বীর মুক্তিযোদ্ধা, শিক্ষক ও খেলোয়াড়। তিনি ১৯৩৭ সালের ৬ নভেম্বর রৌমারী ইউনিয়নের চাক্তাবাড়ী গ্রামে জন্মগ্রহণ করেন এবং ২০১১ সালের ২৫ জুন মৃত্যুবরণ করেন।",
    contributions: [
      {
        label: "ভাষা আন্দোলন ও মুক্তিযুদ্ধ",
        detail:
          "রৌমারী উপজেলার একমাত্র ভাষা সৈনিক হিসেবে পরিচিত ছিলেন তিনি, পাশাপাশি ১৯৭১ সালের মহান মুক্তিযুদ্ধেও সক্রিয়ভাবে অংশ নেন।",
      },
      {
        label: "শিক্ষা ও খেলাধুলা",
        detail:
          "বাঘমাড়া সরকারি প্রাথমিক বিদ্যালয় ও ফলুয়ারচর জুনিয়র স্কুলে প্রাথমিক ও মাধ্যমিক পর্যায়ের পড়াশোনা শুরু করে দেওয়ানগঞ্জ থেকে এসএসসি ও এইচএসসি পাস করেন এবং ঢাকায় অনার্স ও বিএসসি সম্পন্ন করেন। নিজ অঞ্চলে একজন আদর্শবান শিক্ষক ও খেলোয়াড় হিসেবেও তাঁর বিশেষ পরিচিতি ছিল।",
      },
      {
        label: "মৃত্যু ও স্মৃতি",
        detail:
          "২০১১ সালের ২৫ জুন পরলোকগমন করার পর তাঁকে পারিবারিক কবরস্থানে দাফন করা হয়।",
      },
    ],
  },
  {
    id: 2,
    name: "অধ্যাপক ইমান আলী",
    title: "প্রতিভাবান শিক্ষাবিদ ও গণিতবিদ",
    lifespan: "মৃত্যু: ৯ সেপ্টেম্বর ১৯৯৬",
    birthplace: "পাখীউড়া, রৌমারী, কুড়িগ্রাম",
    image: professorImanAliImg,
    summary:
      "কুড়িগ্রামের রৌমারী থানার পাখীউড়া গ্রামে জন্মগ্রহণকারী অধ্যাপক ইমান আলী ছিলেন একজন অসাধারণ মেধাবী গণিতবিদ ও শিক্ষাবিদ। ঢাকা বিশ্ববিদ্যালয়ে গণিতে অনার্সে প্রথম শ্রেণীতে প্রথম স্থান ও স্বর্ণপদক অর্জনের পর তিনি জগন্নাথ কলেজ ও বুয়েটে অধ্যাপনা করেন।",
    contributions: [
      {
        label: "শিক্ষা ও মেধা",
        detail:
          "১৯৩৯ সালে আসাম প্রদেশে ষষ্ঠ শ্রেণীতে প্রথম, ১৯৪৪ সালে ধুবড়ী সরকারি হাইস্কুল থেকে পূর্ব বাংলার ছাত্রদের মধ্যে শ্রেষ্ঠত্ব অর্জন এবং ঢাকা বিশ্ববিদ্যালয়ে গণিতে অনার্সে প্রথম শ্রেণীতে প্রথম স্থান ও স্বর্ণপদক লাভ করেন।",
      },
      {
        label: "কর্মজীবন ও গবেষণা",
        detail:
          "১৯৫৩ সালে জগন্নাথ কলেজে গণিতের প্রভাষক হিসেবে যোগদান করেন এবং ১৯৬৩ সালে বুয়েটে (তৎকালীন ঢাকা প্রকৌশল বিশ্ববিদ্যালয়) যোগ দিয়ে ১৯৮৬ সালে সহযোগী অধ্যাপক হিসেবে অবসর নেন। ১৯৬৬ সালে যুক্তরাষ্ট্রের কলোরাডো বিশ্ববিদ্যালয়ে বৃত্তিও লাভ করেন।",
      },
      {
        label: "রচিত গ্রন্থ ও স্মৃতি",
        detail:
          "Plane Trigonometry, Intermediate Geometry, Commercial Mathematics, Matrices and Linear Transformation ও Tensor Analysis গ্রন্থসমূহের রচয়িতা। ১৯৯৬ সালের ৯ সেপ্টেম্বর ঢাকায় মৃত্যুবরণ করেন এবং নিজ গ্রামে সমাধিস্থ হন।",
      },
    ],
    books: [
      "Plane Trigonometry",
      "Intermediate Geometry",
      "Commercial Mathematics",
      "Matrices and Linear Transformation",
      "Tensor Analysis",
    ],
    source:
      "সংগৃহীত: 'রৌমারী - রাজিবপুরের আর্থসামাজিক ও রাজনৈতিক বিবর্তন' — অধ্যাপক মোঃ আজিজুর রহমান (পদার্থ বিদ্যা বিভাগ), তেজগাঁও সরকারি কলেজ, ঢাকা।",
    fullBio: [
      "কুড়িগ্রাম জেলার রৌমারী থানার পাখীউড়া গ্রামে এক কৃষক পরিবারে অধ্যাপক ইমান আলী জন্মগ্রহণ করেছিলেন। তাঁর পিতার নাম মহর উদ্দিন মুন্সী এবং মাতার নাম পিয়ারজান বিবি। অধ্যাপক ইমান আলীর হাতেখড়ি হয় টাপুরচর প্রাথমিক মাদ্রাসায়। সেখান থেকে তিনি আসামের সুখচরে এম.ই স্কুলে (মিডল ইংলিশ স্কুল) তৃতীয় শ্রেণীতে ভর্তি হন। ১৯৩৯ সালে এই স্কুল থেকে জুনিয়র স্কুল ফাইনাল (৬ষ্ঠ শ্রেণী) পরীক্ষায় অংশগ্রহণ করে আসাম প্রদেশে প্রথম স্থান অধিকার করেন।",
      "১৯৪৪ সালে ধুবড়ী সরকারি হাইস্কুল থেকে দুই বিষয়ে লেটার নম্বরসহ প্রথম বিভাগে ম্যাট্রিক পাশ করেন; পূর্ব বাংলার ছাত্রদের মধ্যে তিনি ছিলেন প্রথম শ্রেষ্ঠত্ব অর্জনকারী ছাত্র। আই.এস-সি পড়ার জন্য গৌহাটি কলেজে ভর্তি হয়ে সর্বোচ্চ নম্বর পেলেও বঙ্গ প্রদেশের বাসিন্দা হওয়ায় বৃত্তি থেকে বঞ্চিত হন। পরবর্তীতে করটিয়া সাদত কলেজ থেকে ঢাকা বিভাগে প্রথম স্থান অধিকার করে আই.এ পাশ করেন এবং ঢাকা বিশ্ববিদ্যালয়ে গণিতে অনার্সে প্রথম শ্রেণীতে প্রথম স্থান অর্জন করে স্বর্ণপদক লাভ করেন। এম.এ শ্রেণীতেও প্রথম স্থান অধিকার করেন।",
      "১৯৫৩ সালের ১লা ফেব্রুয়ারি জগন্নাথ কলেজে গণিতের প্রভাষক হিসেবে কর্মজীবন শুরু করেন এবং ১৯৬৩ সালের জুন মাসে ঢাকা প্রকৌশল বিশ্ববিদ্যালয়ে (বুয়েট) যোগদান করেন। ১৯৬৬ সালে যুক্তরাষ্ট্রের কলোরাডো বিশ্ববিদ্যালয়ে (বোল্ডার) ডক্টরেট ডিগ্রির বৃত্তি পেলেও অসুস্থতার কারণে গবেষণা অসমাপ্ত রেখে দেশে ফিরে আসেন এবং ১৯৮৬ সালে সহযোগী অধ্যাপক হিসেবে বুয়েট থেকে অবসর গ্রহণ করেন।",
      "শ্বেতী ও ডায়াবেটিসের মতো জটিল রোগের সাথে সংগ্রাম করেও তিনি ছাত্র-ছাত্রীদের জন্য মূল্যবান গণিতের গ্রন্থ রচনা করেন। ১৯৯৬ সালের ৯ সেপ্টেম্বর ঢাকার বাংলাবাজারের ২৪ জয়চন্দ ঘোষ লেনের নিজ বাসগৃহ 'সাইন্স কর্ণার'-এ মৃত্যুবরণ করেন এবং নিজ গ্রামের পারিবারিক কবরস্থানে বাবা-মায়ের পাশে সমাধিস্থ হন।",
    ],
  },
  {
    id: 3,
    name: "কিশমত আলী মাস্টার",
    title: "জাতীয় বক্সিং চ্যাম্পিয়ন, বীর মুক্তিযোদ্ধা ও আদর্শ শিক্ষক",
    lifespan: "শিক্ষকতা: ১৯৭১ – ১৯৯৯ (২৮ বছর)",
    birthplace: "পাখীউড়া, রৌমারী, কুড়িগ্রাম",
    image: kishmatAliMasterImg,
    summary:
      "কুড়িগ্রামের রৌমারী উপজেলার পাখীউড়া গ্রামের এক প্রান্তিক মানুষ কিশমত আলী মাস্টার—যিনি একাধারে ১৯৬৭ সালের করাচি জাতীয় মুষ্টিযুদ্ধের স্বর্ণপদকজয়ী চ্যাম্পিয়ন ('কিশমত বক্সার'), একাত্তরের ১১ নম্বর সেক্টরের অকুতোভয় মুক্তিযোদ্ধা এবং তিনতেলী সরকারি প্রাথমিক বিদ্যালয়ের ২৮ বছরের আদর্শ শিক্ষক।",
    contributions: [
      {
        label: "রিংয়ের লড়াই (১৯৬৭)",
        detail:
          "১৯৬৭ সালে করাচিতে অনুষ্ঠিত ১৩তম জাতীয় মুষ্টিযুদ্ধ প্রতিযোগিতার ফাইনালে স্বর্ণপদক জয় করে 'কিশমত বক্সার' হিসেবে বাঙালির আত্মমর্যাদার উজ্জ্বল দৃষ্টান্ত স্থাপন করেন।",
      },
      {
        label: "মুক্তিযুদ্ধের রণাঙ্গন (১৯৭১)",
        detail:
          "বক্সিং গ্লাভস খুলে থ্রি-নট-থ্রি রাইফেল হাতে তুলে নেন; ১১ নম্বর সেক্টরের অধীনে রৌমারী মুক্তাঞ্চলে ১২ দিনের সম্মুখ যুদ্ধে অসীম সাহসিকতার পরিচয় দেন।",
      },
      {
        label: "মানুষ গড়ার কারিগর (১৯৭১–১৯৯৯)",
        detail:
          "দেশ স্বাধীন হওয়ার পর তিনতেলী সরকারি প্রাথমিক বিদ্যালয়ে দীর্ঘ ২৮ বছর শিক্ষকতা করে 'কিশমত মাস্টার' হিসেবে মানুষের হৃদয়ে স্থায়ী আসন লাভ করেন।",
      },
    ],
    source:
      "সূত্র: দৈনিক অভয় নগর পত্রিকায় সাংবাদিক খন্দকার মোহাম্মদ জাকির-এর বিশেষ কলাম।",
    fullBio: [
      "ইতিহাস কখনো কখনো একাই এক একটি মানুষের কাঁধে ভর করে হেঁটে চলে। কুড়িগ্রামের রৌমারী উপজেলার পাখীউড়া গ্রামের এক প্রান্তিক মানুষ কিশমত আলী মাস্টার তেমনই এক জীবন্ত ইতিহাস—যিনি একাধারে বক্সিং রিং কাঁপানো চ্যাম্পিয়ন, একাত্তরের বীর মুক্তিযোদ্ধা এবং পরবর্তী প্রজন্মের কারিগর এক আদর্শ শিক্ষক।",
      "অধ্যায় ১ — রিংয়ের লড়াই: বিংশ শতাব্দীর ষাটের দশকে তৎকালীন পশ্চিম পাকিস্তানি শাসকদের দম্ভের দেয়ালে প্রথম সজোরে আঘাত করেছিলেন রৌমারীর সন্তান কিশমত আলী। ১৯৬৭ সালে করাচিতে অনুষ্ঠিত ১৩তম জাতীয় মুষ্টিযুদ্ধ প্রতিযোগিতার ফাইনালে স্বর্ণপদক জিতে 'কিশমত বক্সার' প্রমাণ করেছিলেন, সুযোগ পেলে বাঙালি মাথা নোয়াতে জানে না।",
      "অধ্যায় ২ — গ্লাভস খুলে রাইফেল: ১৯৭১ সালে দেশমাতৃকার ডাকে হাতের গ্লাভস ছুড়ে ফেলে তুলে নেন থ্রি-নট-থ্রি রাইফেল। ১১ নম্বর সেক্টরের অধীনে রৌমারী মুক্তাঞ্চলে ১২ দিনের সম্মুখ যুদ্ধে বক্সিং রিংয়ের ক্ষিপ্রতা ও সাহস কাজে লাগিয়ে শত শত মুক্তিযোদ্ধার বুকে জয়ের প্রেরণা জোগান।",
      "অধ্যায় ৩ — চক, ডাস্টার এবং মানুষ গড়ার কারিগর: দেশ স্বাধীন হওয়ার পর রাইফেল জমা দিয়ে তিনতেলী সরকারি প্রাথমিক বিদ্যালয়ের শ্রেণিকক্ষে দীর্ঘ ২৮ বছর (১৯৭১–১৯৯৯) ক্লান্তিহীনভাবে জ্ঞানের আলো ছড়িয়েছেন। তাঁর নিজের ভাষায়: \"বক্সিং শুধু শক্তির খেলা নয়, এটা আত্মসম্মানের লড়াই। রিংয়ে যে মাথা উঁচু রাখতে পারে, সে দেশের জন্যও মাথা উঁচু রাখে।\"",
      "তাঁর আট সন্তানের মধ্যে ফারুক আহমেদ স্বপন ও ফিরোজ আহমেদরা সমাজে নিজ যোগ্যতায় প্রতিষ্ঠিত। রৌমারী তথা গোটা বাংলাদেশের এই নিভৃত কিংবদন্তিকে রাষ্ট্রীয়ভাবে যথাযোগ্য সম্মান দেওয়া সময়ের দাবি।",
    ],
  },
];

const NotablePersonalitiesSection = () => {
  const [selectedPerson, setSelectedPerson] = useState(null);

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
      itemListElement: NOTABLE_PERSONALITIES.map((person, index) => ({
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
  }, []);

  useEffect(() => {
    if (!selectedPerson) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedPerson(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPerson]);

  return (
    <Section className="py-12 md:py-16">
      <div className="mb-10 text-center">
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
          রৌমারী বিখ্যাত ব্যাক্তিগণ
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400 md:text-base">
          রৌমারীর মাটি ও মানুষের গর্ব — যাঁদের ত্যাগ, শিক্ষা ও অবদানে আলোকিত
          আমাদের জনপদ।
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {NOTABLE_PERSONALITIES.map((person) => (
          <article
            key={person.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:!bg-slate-900"
          >
            {/* Portrait Header */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950">
              {person.image ? (
                <img
                  src={person.image}
                  alt={person.name}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-105"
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
            <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
              {/* Meta Info */}
              <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:!bg-slate-800">
                  <Calendar className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  {person.lifespan}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:!bg-slate-800">
                  <MapPin className="h-3 w-3 text-rose-500" />
                  {person.birthplace}
                </span>
              </div>

              <p className="line-clamp-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                {person.summary}
              </p>

              {/* Read More Button */}
              <div className="mt-auto border-t border-slate-200/70 pt-3.5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedPerson(person)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white dark:border-emerald-500/30 dark:!bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>বিস্তারিত পড়ুন →</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Professional Full Bio Modal */}
      {selectedPerson && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="personality-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2.5 backdrop-blur-sm sm:p-4"
          onClick={() => setSelectedPerson(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-2xl dark:border-slate-700/80 dark:!bg-slate-900 dark:text-slate-100 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Compact Fixed Modal Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:!bg-slate-900/95 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-3">
                {selectedPerson.image ? (
                  <img
                    src={selectedPerson.image}
                    alt={selectedPerson.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover object-top ring-2 ring-emerald-500/30 sm:h-14 sm:w-14"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 sm:h-14 sm:w-14">
                    <User className="h-6 w-6" />
                  </div>
                )}
                <div className="min-w-0">
                  <h3
                    id="personality-modal-title"
                    className="truncate text-base font-bold text-slate-900 dark:text-white sm:text-xl"
                  >
                    {selectedPerson.name}
                  </h3>
                  <p className="line-clamp-2 text-[11px] font-semibold leading-snug text-emerald-600 dark:text-emerald-400 sm:text-xs">
                    {selectedPerson.title}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPerson(null)}
                aria-label="Close"
                className="shrink-0 rounded-xl border border-slate-200/80 bg-slate-50 p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white sm:p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Modal Body */}
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6">
              {/* Lifespan & Birthplace Badges */}
              <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:!bg-slate-800">
                  <Calendar className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  {selectedPerson.lifespan}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:!bg-slate-800">
                  <MapPin className="h-3 w-3 text-rose-500" />
                  {selectedPerson.birthplace}
                </span>
              </div>

              {/* Summary / Full Bio */}
              <div className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {selectedPerson.fullBio && selectedPerson.fullBio.length > 0 ? (
                  selectedPerson.fullBio.map((para, i) => <p key={i}>{para}</p>)
                ) : (
                  <p>{selectedPerson.summary}</p>
                )}
              </div>

              {/* Key Contributions */}
              {selectedPerson.contributions &&
                selectedPerson.contributions.length > 0 && (
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:!bg-slate-800/50">
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                      মূল তথ্য ও অবদান
                    </h4>
                    <ul className="space-y-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                      {selectedPerson.contributions.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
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

              {/* Books */}
              {selectedPerson.books && selectedPerson.books.length > 0 && (
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-50/50 p-4 dark:border-emerald-500/20 dark:!bg-emerald-950/25">
                  <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    রচিত মূল্যবান গ্রন্থসমূহ
                  </h4>
                  <ol className="list-inside list-decimal space-y-1 text-xs font-medium text-slate-700 dark:text-slate-200 sm:text-sm">
                    {selectedPerson.books.map((book, idx) => (
                      <li key={idx}>{book}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Source Credit */}
              {selectedPerson.source && (
                <p className="border-t border-slate-200/70 pt-3 text-[11px] italic text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {selectedPerson.source}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </Section>
  );
};

export default NotablePersonalitiesSection;
