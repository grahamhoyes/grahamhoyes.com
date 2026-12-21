import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import remarkCodeTitles from "./remark-code-titles.mjs";
import remarkExtractFrontmatter from "./remark-extract-frontmatter.mjs";
import remarkImgToJsx from "./remark-img-to-jsx.mjs";

const remarkPreset = {
  plugins: [
    // Parses frontmatter so that it isn't rendered as content
    remarkFrontmatter,
    // Makes frontmatter available to rehype-citation
    remarkExtractFrontmatter,
    remarkGfm,
    remarkCodeTitles,
    remarkMath,
    remarkImgToJsx,
  ],
};

export default remarkPreset;
