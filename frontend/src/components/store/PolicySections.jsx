function PolicySections({ sections }) {
  return (
    <>
      {sections.map((section) => (
        <article key={section.title} className="info-content-card">
          <h2>{section.title}</h2>
          {section.paragraphs?.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
          {section.body?.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
          {section.list && (
            <ul>
              {section.list.map((item) => (
                <li key={item.slice(0, 40)}>{item}</li>
              ))}
            </ul>
          )}
          {section.ordered && (
            <ol>
              {section.ordered.map((item) => (
                <li key={item.slice(0, 40)}>{item}</li>
              ))}
            </ol>
          )}
          {section.note && <p className="info-note">{section.note}</p>}
        </article>
      ))}
    </>
  );
}

export default PolicySections;
