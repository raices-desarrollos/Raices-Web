import { getContent } from '@/content/i18n';

export default function Identity({ locale = 'es', content = getContent(locale).about.identity }) {
  const id = content.id || 'identidad';

  return (
    <section className="section identity-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="identity-copy reveal">
        <p className="kicker">{content.kicker}</p>
        <h2 id={`${id}-title`} className="title-stroke">
          {content.title}
        </h2>
        {content.lead ? <p>{content.lead}</p> : null}
      </div>

      <div className="identity-points">
        <ol className="identity-list reveal-stagger">
          {content.points.map((point, index) => (
            <li key={point.label || point}>
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              {point.label ? (
                <div>
                  <h3 className="identity-point-label">{point.label}</h3>
                  <p>{point.text}</p>
                </div>
              ) : (
                <p>{point}</p>
              )}
            </li>
          ))}
        </ol>
        {content.close ? <p className="identity-close reveal">{content.close}</p> : null}
      </div>
    </section>
  );
}
