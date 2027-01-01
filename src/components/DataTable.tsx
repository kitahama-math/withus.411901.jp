import type { TableData } from '../types';

interface DataTableProps {
  data: TableData;
  printMode?: boolean;
}

export function DataTable({ data, printMode = false }: DataTableProps) {
  if (!data || !data.headers?.length || !data.rows?.length) {
    return null;
  }

  return (
    <div className={printMode ? 'my-3' : 'my-4 overflow-x-auto'}>
      {data.caption && (
        <p className="mb-1.5 text-xs font-medium text-[#475569]">{data.caption}</p>
      )}
      <table
        className={`w-full border-collapse text-center tabular-nums ${
          printMode ? 'text-[9.5pt] border border-[#334155]' : 'text-sm border border-[#CBD5E1]'
        }`}
      >
        <thead>
          <tr className={printMode ? 'bg-[#F1F5F9]' : 'bg-[#F8FAFC]'}>
            {data.headers.map((header, idx) => (
              <th
                key={idx}
                className={`px-3 py-2 font-bold text-[#0F172A] whitespace-nowrap ${
                  printMode
                    ? 'border border-[#334155]'
                    : 'border border-[#CBD5E1]'
                }`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="bg-white">
              {data.headers.map((_, colIdx) => (
                <td
                  key={colIdx}
                  className={`px-3 py-2 text-[#1E293B] ${
                    printMode
                      ? 'border border-[#334155]'
                      : 'border border-[#CBD5E1]'
                  }`}
                >
                  {row[colIdx] ?? ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
