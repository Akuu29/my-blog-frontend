import { useEffect, useState } from "react";

import type { ArticleHeading } from "./useArticleHeadings";

// A heading counts as reached once it is this close to the top of the window
const ACTIVE_OFFSET_PX = 40;

const findActiveId = (headings: Array<ArticleHeading>) => {
  // The last sections may be too short to ever reach the top
  const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
  if (isAtBottom && window.scrollY > 0) return headings[headings.length - 1]?.id;

  return headings.filter(({ id }) => {
    const element = document.getElementById(id);
    return element !== null && element.getBoundingClientRect().top <= ACTIVE_OFFSET_PX;
  }).pop()?.id;
};

// ID of the heading of the section being read. undefined above the first heading
export function useActiveHeading(headings: Array<ArticleHeading>) {
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    const update = () => setActiveId(findActiveId(headings));
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);

  return activeId;
}
