import React from "react";
import HeroSection from "./HeroSection";
import MissionSection from "./MissionSection";
import NotablePersonalitiesSection from "./NotablePersonalitiesSection";
import FeaturedProjectsSection from "./FeaturedProjectsSection";
import ServicesSection from "./ServicesSection";
import TeamSection from "./TeamSection";
import DonateSection from "./DonateSection";
import TestimonialsSection from "./TestimonialsSection";
import SEO from "../../Components/shared/SEO";
import FAQSection from "../../Components/shared/FAQSection";

const HOME_FAQS = [
  {
    question: "What is RSWA (Rowmari Students Welfare Association)?",
    answer:
      "Rowmari Students Welfare Association (RSWA) is a student-led non-profit social welfare organization in Rowmari Upazila, Kurigram, Bangladesh, founded on September 23, 2009. RSWA runs educational support, the RSWA Virtual Blood Bank, emergency contact directories, and community relief programs.",
  },
  {
    question: "How can I find emergency blood donors in Rowmari Blood Bank?",
    answer:
      "Visit the RSWA Virtual Blood Bank (/blood) to filter verified donors by blood group (A+, A-, B+, B-, O+, O-, AB+, AB-) or search by name, address, and SSC batch, then reveal and call the donor's contact number directly.",
  },
  {
    question: "How do I register as a blood donor in RSWA?",
    answer:
      "You can register as a donor in under a minute by visiting the Add Blood Group page (/add-bg) and submitting your name, blood group, SSC batch, address, and phone number.",
  },
  {
    question: "Where can I find Rowmari emergency numbers and bus schedules?",
    answer:
      "Go to the Important Numbers page (/numbers) for Rowmari Hospital, Police Station, Fire Service, Ambulance contacts, and Dhaka–Rowmari bus counter numbers.",
  },
  {
    question: "Who are some notable personalities of Rowmari (রৌমারী বিখ্যাত ব্যাক্তিগণ)?",
    answer:
      "Rowmari has produced pioneering figures including Language Movement veteran and freedom fighter Rostom Ali Dewan (রোস্তম আলী দেওয়ান), BUET mathematician and author Professor Iman Ali (অধ্যাপক ইমান আলী), and 1967 national boxing champion, freedom fighter, and teacher Kishmat Ali Master (কিশমত আলী মাস্টার).",
  },
];

const Home = () => {
  return (
    <div className="mx-auto w-full sm:w-11/12">
      <SEO
        title="RSWA | Rowmari Students Welfare Association & Blood Bank"
        description="Official website of RSWA (Rowmari Students Welfare Association). Find emergency blood donors in Rowmari Blood Bank (RSWA Blood), Rowmari emergency numbers, student awards, and social welfare projects."
        keywords="RSWA, rswa, Rowmari Students Welfare Association, blood bank, rswa blood, rowmari blood, rowmari blood bank, rswa blood bank, Rowmari emergency numbers, RSWA Rowmari, রৌমারী ব্লাড ব্যাংক, রৌমারী বিখ্যাত ব্যাক্তিগণ, রোস্তম আলী দেওয়ান, অধ্যাপক ইমান আলী, কিশমত আলী মাস্টার, কিশমত বক্সার, Rostom Ali Dewan, Professor Iman Ali, Kishmat Ali Master"
        canonicalPath="/"
      />
      <HeroSection />

      <NotablePersonalitiesSection />
      <FeaturedProjectsSection />
      <MissionSection />

      <ServicesSection />

      <TeamSection />

      {/* <DonateSection /> */}

      <TestimonialsSection />

      <FAQSection
        title="Frequently Asked Questions about RSWA"
        subtitle="Quick answers about Rowmari Students Welfare Association and our services."
        faqs={HOME_FAQS}
        schemaId="rswa-home-faq-schema"
      />
    </div>
  );
};

export default Home;
