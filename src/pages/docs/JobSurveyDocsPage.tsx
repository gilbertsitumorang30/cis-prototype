import DocsPageHeader from "./DocsPageHeader.tsx";
import { jobSurveyBody } from "./docs-content.ts";

const JobSurveyDocsPage = () => (
  <>
    <DocsPageHeader
      eyebrow="Modul"
      title="Job Survey"
      lead="Alur permintaan client, penugasan surveyor, review hasil, dan status job."
      badges={["Operasional", "CLC-first", "Data contoh"]}
    />
    <div dangerouslySetInnerHTML={{ __html: jobSurveyBody }} />
  </>
);

export default JobSurveyDocsPage;
