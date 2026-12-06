import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  ExternalLink,
  Tag,
} from "lucide-react";
import { FaFacebook } from "react-icons/fa";
import { API_ENDPOINTS } from "../../config/api";
import SEO from "../../Components/shared/SEO";
import ProjectStatusBadge, {
  getCategoryBadgeClass,
} from "../../Components/Projects/ProjectStatusBadge";

const ProjectDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const initialProject = location.state?.project || null;

  const [project, setProject] = useState(initialProject);
  const [loading, setLoading] = useState(!initialProject);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;

    if (!initialProject || (initialProject.slug !== slug && initialProject._id !== slug)) {
      setLoading(true);
    }
    setError(null);

    axios
      .get(`${API_ENDPOINTS.PROJECTS}/${slug}`)
      .then((res) => {
        if (!isMounted) return;
        if (res.data?.data) {
          setProject(res.data.data);
        } else {
          setError("Project not found.");
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Failed to load project details:", err);
        if (!initialProject) {
          setError("Failed to load project details.");
        }
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleFacebookShare = () => {
    if (!project) return;
    const projectUrl = `${window.location.origin}/projects/${project.slug || project._id}`;
    const shareUrl = encodeURIComponent(projectUrl);
    const quote = encodeURIComponent(
      `${project.title}\n\n${project.summary || ""}`,
    );
    const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${quote}`;

    const width = 626;
    const height = 436;
    const left = Math.max(0, (window.screen.width - width) / 2);
    const top = Math.max(0, (window.screen.height - height) / 2);

    window.open(
      facebookShareUrl,
      "facebook-share-dialog",
      `width=${width},height=${height},top=${top},left=${left},toolbar=0,status=0,resizable=1`,
    );
  };

  const isExternalFormLink =
    project?.formLink && /^https?:\/\//i.test(project.formLink);

  return (
    <div className="min-h-screen bg-slate-50 py-8 transition-colors duration-200 dark:bg-slate-950">
      <SEO
        title={
          project
            ? `${project.title} | RSWA Projects`
            : "Project Details | RSWA"
        }
        description={
          project?.summary ||
          "Explore social welfare, educational, relief, and community projects by Rowmari Students Welfare Association (RSWA)."
        }
        image={project?.thumbnail}
        canonicalPath={`/projects/${slug}`}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </button>

        {loading ? (
          <div className="animate-pulse space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="aspect-video w-full rounded-2xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-8 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="h-16 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-16 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-16 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        ) : error || !project ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <Tag className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-700" />
            <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              {error || "Project Not Found"}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              The project you are looking for could not be loaded or may have been removed.
            </p>
            <Link
              to="/projects"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>View All Projects</span>
            </Link>
          </div>
        ) : (
          <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            {/* Hero Thumbnail */}
            <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
              <img
                src={project.thumbnail}
                alt={project.title}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://images.unsplash.com/photo-1532629345422-7515f3d16bb0?w=600&auto=format&fit=crop";
                }}
              />
              <div className="absolute left-3 top-3">
                <ProjectStatusBadge status={project.status} />
              </div>
            </div>

            {/* Category & Dates */}
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-block rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeClass(
                  project.category,
                )}`}
              >
                {project.category}
              </span>
              {project.startDate && (
                <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                  <span>
                    {project.startDate}
                    {project.endDate ? ` — ${project.endDate}` : ""}
                  </span>
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {project.title}
            </h1>

            {/* Summary */}
            {project.summary && (
              <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                {project.summary}
              </p>
            )}

            {/* Impact Metrics */}
            {project.impactMetrics &&
              (project.impactMetrics.location ||
                project.impactMetrics.beneficiaries ||
                project.impactMetrics.volunteersCount > 0) && (
                <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60 sm:grid-cols-3">
                  {project.impactMetrics.location && (
                    <div className="flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 text-rose-500" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          Location
                        </p>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {project.impactMetrics.location}
                        </p>
                      </div>
                    </div>
                  )}
                  {project.impactMetrics.beneficiaries && (
                    <div className="flex items-center gap-2.5">
                      <Users className="h-4 w-4 shrink-0 text-emerald-500" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          Impact / Beneficiaries
                        </p>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {project.impactMetrics.beneficiaries}
                        </p>
                      </div>
                    </div>
                  )}
                  {project.impactMetrics.volunteersCount > 0 && (
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          Volunteers
                        </p>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {project.impactMetrics.volunteersCount} Active
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

            {/* Full Description */}
            <div className="mt-6 space-y-3 border-t border-slate-100 pt-6 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Project Details
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                {project.description || project.summary}
              </p>
            </div>

            {/* Actions Footer */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-3">
                {project.formLink &&
                  (isExternalFormLink ? (
                    <a
                      href={project.formLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-95"
                    >
                      <span>Open Form</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      to={project.formLink}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-95"
                    >
                      <span>Open Form</span>
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  ))}

                <button
                  type="button"
                  onClick={handleFacebookShare}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1877F2] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:bg-[#0d65d9] active:scale-95"
                  title="Share directly to Facebook Feed or Page"
                >
                  <FaFacebook className="h-4 w-4" />
                  <span>Share on Facebook</span>
                </button>
              </div>

              <Link
                to="/projects"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                All Projects
              </Link>
            </div>
          </article>
        )}
      </div>
    </div>
  );
};

export default ProjectDetails;
