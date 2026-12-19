interface Step {
  name: string;
  body: string;
}

/** A real sequence, so it is numbered: step, name, what happens. */
export function Steps({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="border-b border-hairline-strong">
      {steps.map((step, i) => (
        <li key={step.name} className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 border-t border-hairline-strong py-6 lg:grid-cols-9 lg:gap-x-6 lg:py-8">
          <span className="mono pt-[0.7em] text-mono-xs text-slate lg:col-span-1">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="heading-3 lg:col-span-3">{step.name}</h3>
          <p className="col-start-2 max-w-[46ch] text-mist lg:col-span-5 lg:col-start-auto lg:pt-[0.5em]">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
