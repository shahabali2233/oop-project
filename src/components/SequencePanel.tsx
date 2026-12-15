import { useId, useRef, useState } from 'react';
import SequenceRuler from './SequenceRuler';
import { gcContent, invalidBaseCount, parseFasta, sanitizeSequence } from '../lib/sequence';

interface SequencePanelProps {
  index: string;
  role: string;
  title: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  onCommit: () => void;
  placeholder: string;
  maxLength: number;
  tone: 'reference' | 'query';
}

export default function SequencePanel({
  index,
  role,
  title,
  description,
  value,
  onChange,
  onCommit,
  placeholder,
  maxLength,
  tone,
}: SequencePanelProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldId = useId();

  const sequence = sanitizeSequence(value);
  const length = sequence.length;
  const ignored = invalidBaseCount(value);
  const tooLong = length > maxLength;

  const loadFile = async (file: File) => {
    const text = await file.text();
    onChange(parseFasta(text));
  };

  return (
    <section className={`seq-panel seq-panel--${tone}`}>
      <header className="seq-panel-head">
        <span className="mono-label">
          {index} / {role}
        </span>
        <h2>{title}</h2>
        <p>{description}</p>
      </header>

      <div
        className={`seq-field${dragging ? ' is-dragging' : ''}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) void loadFile(file);
        }}
      >
        <label htmlFor={fieldId} className="sr-only">
          {title} sequence
        </label>
        <textarea
          id={fieldId}
          className="seq-input"
          value={value}
          spellCheck={false}
          autoComplete="off"
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onCommit}
          rows={6}
        />
        <div className="seq-field-foot">
          <span className="mono-label">ACGT only · drop .fasta / .txt</span>
          <button type="button" className="link-btn mono-label" onClick={() => inputRef.current?.click()}>
            Load file
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".fasta,.fa,.fna,.txt,text/plain"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void loadFile(file);
              event.target.value = '';
            }}
          />
        </div>
      </div>

      <SequenceRuler length={length} />

      <div className="seq-meta">
        <span>
          <b>{length}</b> bases
        </span>
        <span>
          <b>{gcContent(sequence).toFixed(1)}%</b> GC
        </span>
        {value.length > 0 && (
          <button type="button" className="link-btn mono-label" onClick={() => onChange('')}>
            Clear
          </button>
        )}
      </div>

      {ignored > 0 && (
        <p className="field-note field-note--warn">
          {ignored} character{ignored === 1 ? '' : 's'} ignored — only A, C, G, T and N are scored.
        </p>
      )}
      {tooLong && (
        <p className="field-note field-note--error">
          Trim to {maxLength} bases or fewer before running the analysis.
        </p>
      )}
    </section>
  );
}
