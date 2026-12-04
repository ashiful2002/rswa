import { useEffect } from "react";
import { Link, useRouteError } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import SEO from "../Components/shared/SEO";

const isChunkLoadError = (error) => {
  const message = String(error?.message || error || "");
  return (
    message.includes("Failed to fetch dynamically imported module") ||
    message.includes("Importing a module script failed") ||
    message.includes("ChunkLoadError") ||
    message.includes("Loading chunk")
  );
};

const ErrorPage = () => {
  const error = useRouteError();
  const isNotFound = !error || error?.status === 404;
  const isChunkError = isChunkLoadError(error);

  useEffect(() => {
    if (!isChunkError) return;
    const reloadKey = "rswa-chunk-reload-attempted";
    if (!sessionStorage.getItem(reloadKey)) {
      sessionStorage.setItem(reloadKey, "1");
      window.location.reload();
    }
  }, [isChunkError]);

  const handleReload = () => {
    sessionStorage.removeItem("rswa-chunk-reload-attempted");
    window.location.reload();
  };

  return (
    <div className="mx-auto px-4">
      <SEO
        title={isNotFound ? "404 - Page Not Found | RSWA" : "Page Error | RSWA"}
        noIndex
      />
      <div className="flex h-[80vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="mb-4 animate-pulse text-6xl font-extrabold text-emerald-600 dark:text-emerald-400">
          {isChunkError ? "Update" : isNotFound ? "404" : "Oops!"}
        </h1>
        <h2 className="mb-4 text-2xl font-semibold text-slate-800 dark:text-slate-100 sm:text-3xl">
          {isChunkError
            ? "New Version Available"
            : isNotFound
              ? "Oops! Page Not Found."
              : "Something went wrong."}
        </h2>
        <p className="mb-8 max-w-md text-sm text-slate-600 dark:text-slate-400">
          {isChunkError
            ? "A newer version of RSWA was deployed. Please refresh the page to load the latest update."
            : isNotFound
              ? "The page you are looking for might have been removed or is temporarily unavailable."
              : "An unexpected error occurred while loading this page. Try refreshing or return home."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {!isNotFound && (
            <button
              type="button"
              onClick={handleReload}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-colors duration-300 hover:bg-emerald-700"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh Page</span>
            </button>
          )}
          <Link
            to="/"
            className={`inline-block rounded-xl px-6 py-3 text-sm font-semibold no-underline transition-colors duration-300 ${
              isNotFound
                ? "bg-emerald-600 text-white shadow-lg hover:bg-emerald-700"
                : "border border-slate-200  text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            Go Back Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
