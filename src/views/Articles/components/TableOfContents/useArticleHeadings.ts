import { RefObject, useEffect, useState } from "react";

export type ArticleHeading = {
  id: string;
  text: string;
  level: 2 | 3;
};

// Reads the headings of the rendered article body. They are taken from the DOM rather than the markdown,
// because that is where the markdown renderer puts the IDs to link to.
export function useArticleHeadings(bodyRef: RefObject<HTMLElement>, body: string | undefined) {
  const [headings, setHeadings] = useState<Array<ArticleHeading>>([]);

  useEffect(() => {
    const elements = bodyRef.current?.querySelectorAll<HTMLHeadingElement>("h2[id], h3[id]") ?? [];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the headings only exist after the body is rendered
    setHeadings(Array.from(elements, (element) => ({
      id: element.id,
      text: element.textContent ?? "",
      level: element.tagName === "H2" ? 2 : 3,
    })));
  }, [bodyRef, body]);

  return headings;
}
