export function SectionHeading({
  number,
  title,
  english,
  description,
  children,
}: {
  number: string;
  title: string;
  english: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <div className="section-kicker">
          <span>{number}</span>
          <i />
          {english}
        </div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="section-heading-action">{children}</div>}
    </div>
  );
}
