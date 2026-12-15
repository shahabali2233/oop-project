const CHUNK = 50;

function baseClass(base: string): string {
  if (base === '-') return 'base base--gap';
  if (base === 'N') return 'base base--n';
  return `base base--${base.toLowerCase()}`;
}

interface AlignmentViewProps {
  alignedReference: string;
  alignedQuery: string;
}

/** Renders the alignment as specimen strips: reference, bond symbols, query. */
export default function AlignmentView({ alignedReference, alignedQuery }: AlignmentViewProps) {
  if (!alignedReference.length) {
    return (
      <p className="align-empty">
        No positive-scoring region was found between these sequences with the current model. Try a
        lower mismatch penalty or a different algorithm.
      </p>
    );
  }

  const blocks: Array<{ start: number; reference: string; query: string }> = [];
  for (let start = 0; start < alignedReference.length; start += CHUNK) {
    blocks.push({
      start,
      reference: alignedReference.slice(start, start + CHUNK),
      query: alignedQuery.slice(start, start + CHUNK),
    });
  }

  return (
    <div className="align-view">
      {blocks.map((block) => (
        <div className="align-block" key={block.start}>
          <span className="align-block-index mono-label">{block.start + 1}</span>
          <div className="align-line align-line--ref">
            {block.reference.split('').map((base, index) => (
              <span key={index} className={baseClass(base)}>
                {base}
              </span>
            ))}
          </div>
          <div className="align-line align-line--symbol">
            {block.reference.split('').map((base, index) => {
              const other = block.query[index];
              const isGap = base === '-' || other === '-';
              const isMatch = !isGap && base === other;
              return (
                <span
                  key={index}
                  className={`bond${isGap ? ' bond--gap' : isMatch ? ' bond--match' : ' bond--mismatch'}`}
                >
                  {isGap ? ' ' : isMatch ? '│' : '·'}
                </span>
              );
            })}
          </div>
          <div className="align-line align-line--query">
            {block.query.split('').map((base, index) => (
              <span key={index} className={baseClass(base)}>
                {base}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
