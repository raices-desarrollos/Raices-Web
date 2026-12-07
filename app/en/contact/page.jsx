import { contactPageEn, routesEn } from '../../content/en';
import { pageMetaEn } from '../../lib/metaEn';
import { PageHeader } from '../../components/Primitives';
import ContactEn from '../../components/ContactEn';

export const metadata = pageMetaEn('contact', routesEn.contact);

export default function ContactPageEn() {
  return (
    <>
      <PageHeader kicker={contactPageEn.kicker} title={contactPageEn.title} lead={contactPageEn.lead} />
      <ContactEn
        id="form"
        kicker="Channels"
        title="Write to us."
        text={contactPageEn.text}
        cota={contactPageEn.cota}
        headingLevel="h2"
      />
    </>
  );
}
