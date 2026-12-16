import { useEffect, useState, useCallback, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_ENDPOINTS } from "../../config/api";
import PageTitle from "../../Components/PageTitle";
import SEO from "../../Components/shared/SEO";
import { Tag, CalendarClock, Loader2 } from "lucide-react";
import ProjectCardSkeleton from "../../Components/Projects/ProjectCardSkeleton";

// Lazy loaded components for optimized bundle performance
const TabFilter = lazy(() => import("../../Components/shared/TabFilter"));
const ProjectCard = lazy(() => import("../../Components/Projects/ProjectCard"));
const Pagination = lazy(() => import("../../Components/shared/Pagination"));

const Projects = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [upcomingProjects, setUpcomingProjects] = useState([]);
  const [upcomingLoading, setUpcomingLoading] = useState(true);
  const [meta, setMeta] = useState({
    page: 1,
    limit: 9,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page to 1 whenever category or search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch only Completed projects for public site view
      let url = `${API_ENDPOINTS.PROJECTS}?page=${currentPage}&limit=9&status=Completed&sortField=endDate&sortOrder=desc`;
      if (selectedCategory !== "All") {
        url += `&category=${encodeURIComponent(selectedCategory)}`;
      }
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await axios.get(url);
      if (res.data && res.data.data) {
        setProjects(res.data.data);
        if (res.data.meta) {
          setMeta(res.data.meta);
        }
      } else {
        setProjects([]);
      }
      setLoading(false);
    } catch (err) {
      console.error("Failed to load projects:", err);
      setError("Failed to load projects from server.");
      setLoading(false);
    }
  }, [currentPage, selectedCategory, searchQuery]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    let isMounted = true;
    setUpcomingLoading(true);
    axios
      .get(`${API_ENDPOINTS.PROJECTS}?status=Upcoming&limit=6`)
      .then((res) => {
        if (isMounted && Array.isArray(res.data?.data)) {
          setUpcomingProjects(res.data.data);
        }
      })
      .catch((err) => {
        console.error("Failed to load upcoming events:", err);
      })
      .finally(() => {
        if (isMounted) setUpcomingLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectProject = (project) => {
    if (!project) return;
    navigate(`/projects/${project.slug || project._id}`, {
      state: { project },
    });
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 transition-colors duration-200 dark:bg-slate-950">
      <SEO
        title="RSWA Project & Initiatives | Rowmari Students Welfare Association"
        description="Explore RSWA's completed educational, health, relief, cultural, and environmental projects in Rowmari, Kurigram."
        keywords="RSWA project, RSWA projects, Rowmari Students Welfare Association initiatives, Rowmari social welfare, RSWA impact"
        canonicalPath="/projects"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageTitle
          title="RSWA Project"
          heading="Our Initiatives & Impact"
          className="bg-emerald-700"
        />

        {/* Subtitle */}
        <div className="mb-8 text-center">
          <p className="mx-auto max-w-2xl text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            Explore RSWA&apos;s completed social welfare, educational, relief,
            and environmental projects across Rowmari.
          </p>
        </div>

        {/* Upcoming Events Section (shown only when upcoming events exist) */}
        {upcomingProjects.length > 0 && (
          <section className="mb-10 rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/20 sm:mb-12 sm:rounded-3xl sm:p-6">
            <div className="mb-4 flex flex-col gap-2.5 sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <div className="flex items-start gap-2.5 sm:items-center">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 sm:justify-start">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-xl">
                      Upcoming Events
                    </h2>
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300 sm:hidden">
                      {upcomingProjects.length} Upcoming
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Join and participate in our upcoming initiatives
                  </p>
                </div>
              </div>
              <span className="hidden shrink-0 whitespace-nowrap rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300 sm:inline-flex">
                {upcomingProjects.length} Upcoming
              </span>
            </div>

            <Suspense
              fallback={
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: Math.min(upcomingProjects.length, 3) }).map(
                    (_, index) => (
                      <ProjectCardSkeleton key={index} />
                    ),
                  )}
                </div>
              }
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcomingProjects.map((project) => (
                  <ProjectCard
                    key={project._id || project.slug}
                    project={project}
                    onSelect={handleSelectProject}
                  />
                ))}
              </div>
            </Suspense>
          </section>
        )}

        {/* Lazy Loaded Filter Controls */}
        <Suspense
          fallback={
            <div className="mb-8 h-12 w-full animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          }
        >
          <TabFilter
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchPlaceholder="Search projects..."
          />
        </Suspense>

        {/* States: Skeleton Loading / Error / Empty / Grid */}
        {loading || upcomingLoading ? (
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-200/70 bg-emerald-50/50 py-3 text-xs font-semibold text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading project initiatives...</span>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ProjectCardSkeleton key={index} />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
            <p className="font-semibold">{error}</p>
            <button
              onClick={fetchProjects}
              className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <Tag className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-700" />
            <h3 className="mt-3 text-base font-semibold text-slate-800 dark:text-white">
              No Projects Found
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try adjusting your search query or selecting a different category
              filter.
            </p>
          </div>
        ) : (
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 9 }).map((_, index) => (
                  <ProjectCardSkeleton key={index} />
                ))}
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard
                  key={project._id || project.slug}
                  project={project}
                  onSelect={handleSelectProject}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <Pagination
              currentPage={meta.page || currentPage}
              totalPages={meta.totalPages || 1}
              onPageChange={handlePageChange}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
};

export default Projects;
