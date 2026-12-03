"use client";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const missingKey = error.message?.includes("SUPABASE_SERVICE_ROLE_KEY");
  return (
    <div className="mx-auto max-w-lg rounded-3xl bg-cream-dark p-10 text-center">
      <h1 className="mb-4 font-serif text-3xl text-forest">Something went wrong</h1>
      <p className="mb-8 text-stone">
        {missingKey
          ? "The admin area needs the SUPABASE_SERVICE_ROLE_KEY setting. Add it to .env.local (or Vercel) and restart."
          : "The page couldn’t load. Try again — if it keeps happening, note what you clicked and pass it on."}
      </p>
      <button onClick={reset} className="btn-forest">Try again</button>
    </div>
  );
}
