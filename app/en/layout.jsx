import '../en.css';

/** Sección en inglés. El atributo lang del documento se fija antes de pintar. */
export default function EnglishLayout({ children }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.lang='en';" }} />
      {children}
    </>
  );
}
