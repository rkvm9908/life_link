
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center text-white">
      <p className="text-sm font-semibold uppercase tracking-widest text-red-400">
        Error 404
      </p>

      <h1 className="mt-4 text-5xl font-bold">Page not found</h1>

      <p className="mt-4 max-w-md text-slate-400">
        The page you are looking for does not exist or may have moved.
      </p>

      <Link
        to="/"
        className="mt-8 rounded-xl bg-red-600 px-6 py-3 font-semibold transition hover:bg-red-500"
      >
        Back to home
      </Link>
    </main>
  );
}
