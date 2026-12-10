import type { ReactNode } from 'react';

/*
 * Small building blocks for sample content. Sizes use `em` so the same markup scales
 * with the A4 preview and reads normally in the on-screen preview.
 */

export function Fields({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(7.5em,1fr))] gap-x-[1.2em] gap-y-[0.4em]">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[0.8em] opacity-60">{label}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table className="w-full border-collapse text-start text-[0.95em]">
      <thead>
        <tr className="border-b border-current/20">
          {head.map((cell) => (
            <th
              key={cell}
              className="py-[0.35em] pe-[0.8em] text-start text-[0.85em] font-medium opacity-60"
            >
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index} className="border-b border-current/10 last:border-0">
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} className="py-[0.35em] pe-[0.8em] align-top">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return <span className="opacity-60">{children}</span>;
}
