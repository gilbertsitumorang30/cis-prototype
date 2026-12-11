import DocsPageHeader from "./DocsPageHeader.tsx";
import { glossaryBody } from "./docs-content.ts";

const GlossaryDocsPage = () => (
  <>
    <DocsPageHeader
      eyebrow="Referensi"
      title="Glosarium"
      lead="Istilah yang dipakai di CIS Web, dari CLC sampai thumbnail."
      badges={["Referensi"]}
    />
    <div dangerouslySetInnerHTML={{ __html: glossaryBody }} />
  </>
);

export default GlossaryDocsPage;
