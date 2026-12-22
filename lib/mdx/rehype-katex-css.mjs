import { EXIT, visit } from "unist-util-visit";

/**
 * Adds the KatexStyles component to documents that contain math, so that other
 * pages don't load the KaTeX stylesheet. Must run after rehype-katex.
 */
const rehypeKatexCss = () => (tree) => {
  let hasMath = false;

  visit(tree, "element", (node) => {
    if (!node.properties.className?.includes?.("katex")) return;
    hasMath = true;
    return EXIT;
  });

  if (!hasMath) return;

  tree.children.push({
    type: "mdxJsxFlowElement",
    name: "KatexStyles",
    attributes: [],
    children: [],
  });
};

export default rehypeKatexCss;
