import React from "react";
import HeroSection from "./HeroSection";
import MissionSection from "./MissionSection";
import ServicesSection from "./ServicesSection";
import TeamSection from "./TeamSection";
import DonateSection from "./DonateSection";
import TestimonialsSection from "./TestimonialsSection";
import SEO from "../../Components/shared/SEO";

const Home = () => {
  return (
    <div className="mx-auto w-full sm:w-11/12">
      <SEO
        title="RSWA | Rowmari Students Welfare Association & Blood Bank"
        description="Official website of RSWA (Rowmari Students Welfare Association). Find emergency blood donors in Rowmari Blood Bank (RSWA Blood), Rowmari emergency numbers, student awards, and social welfare projects."
        keywords="RSWA, rswa, Rowmari Students Welfare Association, blood bank, rswa blood, rowmari blood, rowmari blood bank, rswa blood bank, Rowmari emergency numbers, RSWA Rowmari, রৌমারী ব্লাড ব্যাংক"
        canonicalPath="/"
      />
      <HeroSection />

      <MissionSection />

      <ServicesSection />

      <TeamSection />

      {/* <DonateSection /> */}

      <TestimonialsSection />
    </div>
  );
};

export default Home;
