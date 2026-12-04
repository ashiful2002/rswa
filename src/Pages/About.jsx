import { Download } from "lucide-react";
import { aboutBangla } from "../constants";
import PageTitle from "../Components/PageTitle";
import SEO from "../Components/shared/SEO";

const About = () => {
  return (
    <div className="container mx-auto px-4 py-6">
      <SEO
        title="About RSWA | Rowmari Students Welfare Association"
        description="Learn about the history, mission, and constitution of Rowmari Students Welfare Association (RSWA)."
      />
      <PageTitle title="About" heading="about" />

      <div className="mx-auto max-w-4xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 sm:p-8 sm:text-base">
        {aboutBangla &&
          aboutBangla.map((item, index) => <p key={index}>{item.para}</p>)}

        <div className="pt-4">
          <a
            href="https://drive.google.com/uc?export=download&id=17P1-xbsbqbmf76sP-aPllIpvpHHqw9QN"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white no-underline shadow-sm transition-colors hover:bg-emerald-700 sm:text-sm"
          >
            <Download className="h-4 w-4" />
            <span>গঠনতন্ত্র ডাউনলোড করুন</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default About;
