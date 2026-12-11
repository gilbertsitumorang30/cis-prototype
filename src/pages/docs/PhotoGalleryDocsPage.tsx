import DocsPageHeader from "./DocsPageHeader.tsx";
import { galleryBody } from "./docs-content.ts";

const PhotoGalleryDocsPage = () => (
  <>
    <DocsPageHeader
      eyebrow="Modul"
      title="Photo Gallery"
      lead="Menelusuri, memfilter, memperbesar, dan mengunduh bukti foto per job dan container."
      badges={["Bukti foto", "6 kategori", "Preview & unduh"]}
    />
    <div dangerouslySetInnerHTML={{ __html: galleryBody }} />
  </>
);

export default PhotoGalleryDocsPage;
