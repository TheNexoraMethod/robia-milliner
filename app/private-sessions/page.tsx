import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import PageFooter from "@/components/PageFooter";
import PackageCards from "@/components/sessions/PackageCards";
import SlotPicker from "@/components/sessions/SlotPicker";
import AccentHeading from "@/components/ui/AccentHeading";
import { PRIVATE_SESSIONS_CONTENT } from "@/lib/content";
import { getOpenSlots } from "@/lib/sessions";

export const metadata: Metadata = {
  title: "Private 1:1 Sessions — Robia Milliner",
  description: PRIVATE_SESSIONS_CONTENT.subheading,
};

// Refresh availability at most once a minute (instantly when Robia edits it).
export const revalidate = 60;

export default async function PrivateSessionsPage() {
  const slots = await getOpenSlots();
  const c = PRIVATE_SESSIONS_CONTENT;

  return (
    <>
      <NavBar />
      <main id="main">
        <header className="grain relative bg-forest-dark pb-20 pt-36 text-cream sm:pt-40">
          <div className="relative z-[2] mx-auto max-w-7xl px-5 sm:px-8">
            <p className="eyebrow mb-6 text-wood-light">{c.eyebrow}</p>
            <h1 className="mb-6 max-w-3xl font-serif text-5xl leading-[1.02] sm:text-7xl">
              <AccentHeading text={c.heading} accentClassName="text-wood-light" />
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-cream/70">{c.subheading}</p>
          </div>
        </header>

        <section className="bg-cream py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <PackageCards />
          </div>
        </section>

        <section className="bg-cream-dark py-20" aria-labelledby="availability">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow mb-5 text-wood">Availability</p>
              <h2 id="availability" className="mb-5 font-serif text-4xl text-forest">
                When Robia’s <span className="italic text-wood">free</span>
              </h2>
              <p className="mb-6 leading-relaxed text-stone">
                These are the times currently open. Buy a session above, and you’ll be able to
                pick one of these from your student area straight away.
              </p>
              <p className="text-sm text-stone">
                Already bought one?{" "}
                <Link href="/dashboard/sessions" className="text-wood underline underline-offset-4">
                  Book your time
                </Link>
              </p>
            </div>
            <div className="lg:col-span-8">
              <SlotPicker slots={slots} />
            </div>
          </div>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
