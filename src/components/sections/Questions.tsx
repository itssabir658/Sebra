interface QA {
  q: string;
  a: string;
}

/** Question and answer pairs on a two-column hairline grid. */
export function Questions({ items }: { items: readonly QA[] }) {
  return (
    <dl className="grid border-b border-hairline-strong md:grid-cols-2 md:gap-x-10">
      {items.map((item) => (
        <div key={item.q} className="border-t border-hairline-strong py-6 lg:py-8">
          <dt className="heading-4">{item.q}</dt>
          <dd className="mt-3 max-w-[42ch] text-mist">{item.a}</dd>
        </div>
      ))}
    </dl>
  );
}
