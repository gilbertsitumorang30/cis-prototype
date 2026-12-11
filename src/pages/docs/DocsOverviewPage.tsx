import { Link } from "react-router-dom";
import DocsPageHeader from "./DocsPageHeader.tsx";
import { overviewBody } from "./docs-content.ts";

const modules = [
  {
    kicker: "Modul 01",
    title: "Job Survey",
    description:
      "Alur permintaan client, penugasan surveyor, review hasil, dan status job.",
    to: "/docs/job-survey",
  },
  {
    kicker: "Modul 02",
    title: "Photo Gallery",
    description:
      "Menelusuri, memfilter, memperbesar, dan mengunduh bukti foto survei.",
    to: "/docs/photo-gallery",
  },
  {
    kicker: "Referensi data",
    title: "Data Job Survey",
    description:
      "Data yang dicatat pada job, unit, dan hasil inspeksi.",
    to: "/docs/job-survey/data",
  },
  {
    kicker: "Referensi",
    title: "Glosarium",
    description:
      "Istilah yang dipakai di CIS Web, dari CLC sampai thumbnail.",
    to: "/docs/glossary",
  },
];

const DocsOverviewPage = () => (
  <>
    <DocsPageHeader
      eyebrow="CIS Web Prototype"
      title="CIS Web Prototype"
      lead="Panduan operasional dan referensi data untuk prototype CIS Web, mencakup Job Survey dan Photo Gallery."
      badges={["Prototype", "v0.2", "Job Survey", "Photo Gallery"]}
    />

    <div className="module-grid">
      {modules.map((module) => (
        <Link key={module.title} to={module.to} className="module-card">
          <span className="module-kicker">{module.kicker}</span>
          <b>{module.title}</b>
          <p>{module.description}</p>
          <span className="module-arrow">Buka dokumentasi →</span>
        </Link>
      ))}
    </div>

    <div dangerouslySetInnerHTML={{ __html: overviewBody }} />
  </>
);

export default DocsOverviewPage;
