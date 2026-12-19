interface Item {
  name: string;
  line: string;
}

/** Three named inputs on one hairline rule: the things an engagement is measured against. */
export function Triad({ items }: { items: readonly Item[] }) {
  return (
    <dl className="grid border-b border-hairline-strong md:grid-cols-3 md:gap-x-10">
      {items.map((item) => (
        <div key={item.name} className="border-t border-hairline-strong py-6 lg:py-8">
          <dt className="heading-3">{item.name}</dt>
          <dd className="mt-3 max-w-[30ch] text-mist">{item.line}</dd>
        </div>
      ))}
    </dl>
  );
}
