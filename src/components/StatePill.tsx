interface Props {
  state: string;
  stateAbb: string;
  className?: string;
}

export default function StatePill({ stateAbb, className = "" }: Props) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 ${className}`}
    >
      {stateAbb}
    </span>
  );
}
