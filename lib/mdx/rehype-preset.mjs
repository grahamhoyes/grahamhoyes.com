import path from "node:path";

import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypeCitation from "rehype-citation";
import rehypePrismPlus from "rehype-prism-plus";
import rehypePresetMinify from "rehype-preset-minify";

const rehypePreset = {
  plugins: [
    rehypeSlug,
    [
      rehypeAutolinkHeadings,
      {
        behavior: "append",
      },
    ],
    rehypeKatex,
    [rehypeCitation, { path: path.join(process.cwd(), "data") }],
    [rehypePrismPlus, { ignoreMissing: true }],
    rehypePresetMinify,
  ],
};

export default rehypePreset;
