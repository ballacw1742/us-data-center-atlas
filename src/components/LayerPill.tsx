import type { LayerType } from "@/lib/types";

const LAYER_STYLES: Record<LayerType, string> = {
  point: "bg-blue-100 text-blue-800 border border-blue-200",
  building: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  campus: "bg-violet-100 text-violet-800 border border-violet-200",
};

interface Props {
  layer: LayerType;
  small?: boolean;
}

export default function LayerPill({ layer, small = false }: Props) {
  return (
    <span
      className={`inline-flex items-center rounded font-medium ${
        small ? "px-1.5 py-0.5 text-xs" : "px-2 py-0.5 text-xs"
      } ${LAYER_STYLES[layer] ?? "bg-slate-100 text-slate-700"}`}
    >
      {layer}
    </span>
  );
}
