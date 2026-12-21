import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import {
  remarkExtractFrontmatter,
  remarkCodeTitles,
  remarkImgToJsx,
} from "pliny/mdx-plugins/index.js";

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
