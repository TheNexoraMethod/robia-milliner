import AccentHeading from "@/components/ui/AccentHeading";

export default function AuthHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: React.ReactNode;
}) {
  return (
    <header className="mb-10">
      <p className="eyebrow mb-5 text-wood">{eyebrow}</p>
      <h1 className="mb-4 font-serif text-4xl leading-tight text-forest sm:text-5xl">
        <AccentHeading text={title} />
      </h1>
      {intro && <p className="leading-relaxed text-stone">{intro}</p>}
    </header>
  );
}
