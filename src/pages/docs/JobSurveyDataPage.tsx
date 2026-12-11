import DocsPageHeader from "./DocsPageHeader.tsx";
import { jobSurveyDataBody } from "./docs-content.ts";

const JobSurveyDataPage = () => (
  <>
    <DocsPageHeader
      eyebrow="Job Survey / Referensi"
      title="Data Job Survey"
      lead="Data yang dicatat pada job, unit, dan hasil inspeksi."
      badges={["Referensi data", "Job · Unit · Inspeksi"]}
    />
    <div dangerouslySetInnerHTML={{ __html: jobSurveyDataBody }} />
  </>
);

export default JobSurveyDataPage;
