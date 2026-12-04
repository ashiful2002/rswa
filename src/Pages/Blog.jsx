import React from "react";
import BsCard from "../Components/BsCard";
import PageTitle from "../Components/PageTitle";
import SEO from "../Components/shared/SEO";

const Blog = () => {
  return (
    <>
      <div className="container mx-auto">
        <SEO
          title="RSWA Blog & News | Rowmari Students Welfare Association"
          description="Read latest news, community stories, and social welfare updates from Rowmari Students Welfare Association (RSWA)."
          keywords="RSWA blog, RSWA news, Rowmari Students Welfare Association updates, Rowmari community news"
          canonicalPath="/blog"
        />
        <PageTitle title="Blog" heading="blog / news" />
        <BsCard />
      </div>
    </>
  );
};

export default Blog;
