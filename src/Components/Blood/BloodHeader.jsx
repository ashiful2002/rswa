/* eslint-disable react/prop-types */
import React from "react";
import SEO from "../shared/SEO";

/**
 * BloodHeader - Page title, SEO metadata, and registered donor count banner.
 */
const BloodHeader = ({ totalDonors = 0, isLoading = false }) => {
  return (
    <>
      <SEO
        title="RSWA Blood Bank | Rowmari Virtual Blood Bank & Donor Directory"
        description="Search and contact verified blood donors in Rowmari through RSWA Virtual Blood Bank (Rowmari Blood Bank). Find A+, A-, B+, B-, O+, O-, AB+, AB- donors in Rowmari, Kurigram."
        keywords="RSWA, blood bank, rswa blood, rowmari blood, rowmari blood bank, rswa blood bank, Rowmari Blood Donor, Emergency Blood Donor Rowmari, Kurigram Blood Bank, রৌমারী ব্লাড ব্যাংক"
        canonicalPath="/blood"
      />
      <h1 className="pageTitle bg-emerald-600 dark:bg-emerald-400">
        RSWA Virtual Blood Bank
      </h1>
      <p className="mb-6 text-sm font-medium text-slate-600 dark:text-slate-400">
        Save a life today — search among{" "}
        <span className="font-bold text-emerald-600 dark:text-emerald-400">
          {isLoading ? "..." : totalDonors}
        </span>{" "}
        registered donors.
      </p>
    </>
  );
};

export default BloodHeader;

