import { Link } from "react-router-dom";
import SEO from "../Components/shared/SEO";

const ErrorPage = () => {
  return (
    <div className="mx-auto px-4">
      <SEO title="404 - Page Not Found | RSWA" noIndex />
      <div className="flex h-[80vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="mb-4 animate-pulse text-6xl font-extrabold text-emerald-600 dark:text-emerald-400">
          404
        </h1>
        <h2 className="mb-4 text-3xl font-semibold text-slate-800 dark:text-slate-100">
          Oops! Page Not Found.
        </h2>
        <p className="mb-8 max-w-md text-sm text-slate-600 dark:text-slate-400">
          The page you are looking for might have been removed or is temporarily
          unavailable.
        </p>
        <Link
          to="/"
          className="inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white no-underline shadow-lg transition-colors duration-300 hover:bg-emerald-700"
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;
