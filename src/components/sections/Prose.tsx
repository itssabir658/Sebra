/** Running text at a readable measure. The first paragraph is the lead. */
export function Prose({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className="max-w-[40rem] space-y-6">
      {paragraphs.map((p, i) => (
        <p key={p} className={i === 0 ? 'lead' : 'text-mist'}>
          {p}
        </p>
      ))}
    </div>
  );
}
