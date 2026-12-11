import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import "./docs.css";

const pageLabels: Record<string, string> = {
  "": "Ringkasan",
  "job-survey": "Job Survey",
  "job-survey/data": "Data Job Survey",
  "photo-gallery": "Photo Gallery",
  glossary: "Glosarium",
};

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? "active" : undefined;

const DocsLayout = () => {
  const location = useLocation();
  const relativePath = location.pathname.replace(/^\/docs\/?/, "");
  const currentLabel = pageLabels[relativePath] ?? "Dokumentasi";

  return (
    <>
      <aside className="sidebar">
        <div className="brand">
          <span className="kicker">
            <span className="dot" /> CIS Docs
          </span>
          <h1>CIS Web Prototype</h1>
          <p>Job Survey &amp; Photo Gallery</p>
        </div>

        <nav className="nav" aria-label="Dokumentasi">
          <div className="nav-group">Umum</div>
          <NavLink to="/docs" end className={navClass}>
            Ringkasan
          </NavLink>

          <div className="nav-group">Job Survey</div>
          <NavLink to="/docs/job-survey" end className={navClass}>
            Operasional
          </NavLink>
          <NavLink to="/docs/job-survey/data" end className={navClass}>
            Data job &amp; inspeksi
          </NavLink>

          <div className="nav-group">Photo Gallery</div>
          <NavLink to="/docs/photo-gallery" end className={navClass}>
            Dokumentasi galeri
          </NavLink>

          <div className="nav-group">Referensi</div>
          <NavLink to="/docs/glossary" end className={navClass}>
            Glosarium
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <Link to="/docs">CIS Web Prototype</Link>
          <br />
          Job Survey · Photo Gallery
        </div>
      </aside>

      <main className="main">
        <div className="content">
          <div className="topbar">
            <div className="crumbs">
              CIS <span>/</span> Docs <span>/</span> {currentLabel}
            </div>
            <span className="public">Prototype</span>
          </div>

          <div className="mobile-nav">
            <details>
              <summary>Daftar isi</summary>
              <div className="links">
                <Link to="/docs">Ringkasan</Link>
                <Link to="/docs/job-survey">Job Survey</Link>
                <Link to="/docs/job-survey/data">
                  Data job &amp; inspeksi
                </Link>
                <Link to="/docs/photo-gallery">Photo Gallery</Link>
                <Link to="/docs/glossary">Glosarium</Link>
              </div>
            </details>
          </div>

          <Outlet />

          <footer className="docs-footer">
            <b>CIS Web Prototype Docs</b> · v0.2
            <br />
            Disusun dari Initial Business Requirements CIS v0.7, TSI
            Exceptions, dan kondisi prototype cis-web saat ini.
          </footer>
        </div>
      </main>
    </>
  );
};

export default DocsLayout;
