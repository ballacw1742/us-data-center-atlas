export default function AboutPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">About This Site</h1>
        <p className="text-slate-500 text-sm mb-8">
          Data snapshot taken May 2025 from IM3 Atlas v1
        </p>

        <section className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800 mb-3">What this is</h2>
          <p className="text-slate-600 mb-3">
            The US Data Center Atlas is an open-data visualization of the{" "}
            <strong>IM3 Open Source Data Center Atlas</strong> published by Pacific Northwest National
            Laboratory (PNNL). It maps every{" "}
            <em>existing</em> data center in the United States that has been identified in OpenStreetMap,
            covering 1,479 facilities across all 50 states.
          </p>
          <p className="text-slate-600">
            This site provides a searchable, filterable table view and an interactive map to explore
            the dataset. It is a read-only public reference tool — no accounts, no tracking, no analytics.
            Data is loaded entirely client-side from a static JSON snapshot; the site functions fully
            offline once loaded (except for map tiles from OpenStreetMap).
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800 mb-3">Data Source</h2>
          <div className="space-y-2 text-slate-600 text-sm">
            <p>
              <strong>Title:</strong> IM3 Open Source Data Center Atlas
            </p>
            <p>
              <strong>Publisher:</strong> Pacific Northwest National Laboratory (PNNL)
            </p>
            <p>
              <strong>Year:</strong> 2025
            </p>
            <p>
              <strong>DOI:</strong>{" "}
              <a
                href="https://doi.org/10.57931/2550666"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                10.57931/2550666
              </a>
            </p>
            <p>
              <strong>Repository:</strong>{" "}
              <a
                href="https://github.com/IMMM-SFA/datacenter-atlas"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                github.com/IMMM-SFA/datacenter-atlas
              </a>
            </p>
            <p>
              <strong>MSD-LIVE:</strong>{" "}
              <a
                href="https://msd-live.pnnl.gov"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                msd-live.pnnl.gov
              </a>
            </p>
            <p>
              <strong>Derived from:</strong>{" "}
              <a
                href="https://www.openstreetmap.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                OpenStreetMap
              </a>
            </p>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800 mb-3">License</h2>
          <p className="text-slate-600 mb-3">
            The dataset is published under the{" "}
            <strong>Open Database License (ODbL) 1.0</strong>. Attribution to PNNL and OpenStreetMap
            is required when using or redistributing this data.
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded p-4 text-xs text-slate-600 font-mono leading-relaxed">
            <p className="mb-2">
              This dataset is made available under the Open Database License (ODbL):
            </p>
            <p className="mb-2">
              You are free to copy, distribute, transmit, and adapt the data, as long as you credit
              the IM3 Open Source Data Center Atlas and OpenStreetMap contributors. If you alter, transform,
              or build upon this data, you may distribute the result only under the same licence. The
              full licence is available at:{" "}
              <a
                href="https://opendatacommons.org/licenses/odbl/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                https://opendatacommons.org/licenses/odbl/
              </a>
            </p>
            <p>
              © OpenStreetMap contributors. Data from openstreetmap.org is available under the Open
              Database License.
            </p>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800 mb-3">Important Caveats</h2>
          <ul className="space-y-2 text-slate-600 text-sm list-disc list-inside">
            <li>
              <strong>Crowdsourced completeness:</strong> Derived from OpenStreetMap — coverage depends
              on community contributions and varies by region.
            </li>
            <li>
              <strong>Duplicate layer rows:</strong> The same physical facility may appear in multiple
              layers (point + building + campus). All rows are shown; use the Layer filter to narrow down.
            </li>
            <li>
              <strong>Missing operator and size info:</strong> Operator names and square footage are
              often absent in OSM-sourced data — especially for smaller or less prominent facilities.
            </li>
            <li>
              <strong>Existing facilities only:</strong> This dataset covers only currently existing
              data centers. Announced, under-construction, or decommissioned facilities are not included.
            </li>
            <li>
              <strong>Coordinate accuracy:</strong> Coordinates reflect OSM node positions, which may
              be approximate for large campus-type facilities.
            </li>
          </ul>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800 mb-3">Acknowledgments</h2>
          <div className="text-slate-600 text-sm space-y-3">
            <p>
              This site uses data from the <strong>IM3 Open Source Data Center Atlas</strong>, published
              by Pacific Northwest National Laboratory (PNNL) under the U.S. Department of Energy&apos;s
              Integrated Multi-sector, Multi-scale (IM3) project.
            </p>
            <p>
              <strong>Suggested citation:</strong>{" "}
              <em>
                Kernan, M., et al. (2025). IM3 Open Source Data Center Atlas [Dataset]. Pacific Northwest
                National Laboratory. https://doi.org/10.57931/2550666
              </em>
            </p>
            <p>
              This research was supported by the U.S. Department of Energy, Office of Science, as part
              of research in MultiSector Dynamics, Earth and Environmental System Modeling Program.
            </p>
            <p className="text-slate-400 text-xs">
              This site is not affiliated with, endorsed by, or officially connected to PNNL, the
              U.S. Department of Energy, or OpenStreetMap.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
