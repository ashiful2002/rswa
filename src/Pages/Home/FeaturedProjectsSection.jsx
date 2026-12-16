import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import Section from "../../Components/shared/Section";
import ProjectCard from "../../Components/Projects/ProjectCard";
import { API_ENDPOINTS } from "../../config/api";

const FeaturedProjectsSection = () => {
  const navigate = useNavigate();

  const { data: featuredProjects = [], isLoading } = useQuery({
    queryKey: ["featuredProjectsHome"],
    queryFn: async () => {
      const res = await axios.get(
        `${API_ENDPOINTS.PROJECTS}?featured=true&limit=6&sortField=endDate&sortOrder=desc`,
      );
      return res?.data?.data || [];
    },
    staleTime: 60 * 1000,
  });

  if (!isLoading && featuredProjects.length === 0) {
    return null;
  }

  return (
    <Section className="!pb-10 !pt-4 sm:!pb-12 sm:!pt-6">
      <div className="mb-8 text-center sm:mb-10">
        
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl md:text-4xl">
          Featured Projects
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400 md:text-base">
          Highlighted community, education, and welfare initiatives led by RSWA.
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
          {featuredProjects.map((project) => (
            <ProjectCard
              key={project._id || project.slug}
              project={project}
              onSelect={(selected) =>
                navigate(`/projects/${selected.slug || selected._id}`, {
                  state: { project: selected },
                })
              }
            />
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-center sm:mt-10">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-600 px-6 py-3 text-sm font-semibold text-white no-underline shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md"
        >
          <span>View All Projects</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </Section>
  );
};

export default FeaturedProjectsSection;
