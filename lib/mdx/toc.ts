import GithubSlugger from "github-slugger";
import { toString } from "mdast-util-to-string";
import { remark } from "remark";
import { visit } from "unist-util-visit";

export interface TocItem {
  value: string;
  // Link to the heading, "#heading-text"
  url: string;
  depth: number;
}

export type Toc = TocItem[];

/**
 * Lists the headings in markdown source, with links to the IDs that
 * rehype-slug gives them
 */
export const extractToc = (markdown: string): Toc => {
  const slugger = new GithubSlugger();
  const toc: Toc = [];

  visit(remark().parse(markdown), "heading", (node) => {
    const value = toString(node);
    toc.push({ value, url: "#" + slugger.slug(value), depth: node.depth });
  });

  return toc;
};
