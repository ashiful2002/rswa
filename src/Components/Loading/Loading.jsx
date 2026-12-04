/* eslint-disable react/prop-types */
import React from "react";

const Loading = ({ children }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[65vh] w-full flex-col items-center justify-center px-4 py-16"
    >
      <div className="relative flex h-12 w-12 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-4 border-emerald-500/20" />
        <span className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent dark:border-emerald-400 dark:border-t-transparent" />
      </div>
      <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
        {children ? `Loading ${children}...` : "Loading, please wait..."}
      </p>
    </div>
  );
};

export default Loading;
