import path from "node:path";

import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypeCitation from "rehype-citation";
import rehypePrismPlus from "rehype-prism-plus";

import rehypeKatexCss from "./rehype-katex-css.mjs";
import rehypeToc from "./rehype-toc.mjs";

const rehypePreset = {
  plugins: [
    rehypeSlug,
    // After rehype-slug, for heading IDs, and before rehype-autolink-headings
    // and rehype-katex, which add content to headings
    rehypeToc,
    [
      rehypeAutolinkHeadings,
      {
        behavior: "append",
      },
    ],
    rehypeKatex,
    rehypeKatexCss,
    [rehypeCitation, { path: path.join(process.cwd(), "data") }],
    [rehypePrismPlus, { ignoreMissing: true }],
  ],
};

export default rehypePreset;
