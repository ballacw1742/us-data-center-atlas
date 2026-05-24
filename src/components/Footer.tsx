export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs py-4 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>
          Data:{" "}
          <a
            href="https://doi.org/10.57931/2550666"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-white underline underline-offset-2"
          >
            IM3 Open Source Data Center Atlas (PNNL, 2025)
          </a>{" "}
          · Derived from{" "}
          <a
            href="https://www.openstreetmap.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-white underline underline-offset-2"
          >
            OpenStreetMap
          </a>{" "}
          · ODbL License · Not affiliated with PNNL or OSM
        </p>
        <p className="text-slate-500">© {new Date().getFullYear()} · Open data, open code</p>
      </div>
    </footer>
  );
}
