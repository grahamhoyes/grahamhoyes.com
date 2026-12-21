import { visit } from "unist-util-visit";
import { load } from "js-yaml";

/**
 * Adds the frontmatter parsed by remark-frontmatter to the file's data, where
 * rehype-citation reads the bibliography from
 */
const remarkExtractFrontmatter = () => (tree, file) => {
  visit(tree, "yaml", (node) => {
    file.data.frontmatter = load(node.value);
  });
};

export default remarkExtractFrontmatter;
