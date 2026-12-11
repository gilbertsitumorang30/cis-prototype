interface DocsPageHeaderProps {
  eyebrow: string;
  title: string;
  lead: string;
  badges?: string[];
}

const DocsPageHeader = ({
  eyebrow,
  title,
  lead,
  badges = [],
}: DocsPageHeaderProps) => (
  <header className="hero compact">
    <div className="eyebrow">{eyebrow}</div>
    <h1>{title}</h1>
    <p className="lead">{lead}</p>
    {badges.length > 0 ? (
      <div className="badges">
        {badges.map((badge, index) => (
          <span
            key={badge}
            className={`badge ${index === 0 ? "green" : index === 1 ? "" : "blue"}`}
          >
            {badge}
          </span>
        ))}
      </div>
    ) : null}
  </header>
);

export default DocsPageHeader;
