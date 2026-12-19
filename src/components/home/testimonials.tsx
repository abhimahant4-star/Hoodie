import { Reveal } from "@/components/ui/reveal";

/** Sample copy for layout only. Replace with real customer quotes before launch. */
const quotes = [
  { text: "Heavy in the way a good coat is heavy. I stopped reaching for anything else by the second week.", name: "Sample customer", item: "Core Heavyweight" },
  { text: "I turned it round on the product page before buying. What arrived looked exactly like that.", name: "Sample customer", item: "After Dark Oversized" },
  { text: "The hood stays up in the wind. That was all I wanted, and nobody else gets it right.", name: "Sample customer", item: "01 Heavyweight Zip" },
];

export function Testimonials() {
  return (
    <ul className="grid gap-x-6 gap-y-10 md:grid-cols-3 lg:gap-x-12">
      {quotes.map((q, i) => (
        <li key={q.item}>
          <Reveal delay={i * 0.07} className="h-full">
            <figure className="flex h-full flex-col border-t border-ink/25 pt-6">
              <blockquote className="max-w-[34ch] text-xl leading-normal tracking-[-0.01em] lg:text-[1.375rem]">“{q.text}”</blockquote>
              <figcaption className="mt-auto pt-8 text-sm"><span className="font-medium">{q.name}</span><span className="block text-ink/70">{q.item}</span></figcaption>
            </figure>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
