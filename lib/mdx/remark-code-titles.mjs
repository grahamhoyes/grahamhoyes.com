import { visit } from "unist-util-visit";

/**
 * Adds a title above code blocks whose language is followed by a colon and
 * the title, like ```js:example.js
 */
const remarkCodeTitles = () => (tree) =>
  visit(tree, "code", (node, index, parent) => {
    const separator = (node.lang ?? "").indexOf(":");
    if (separator < 0) return;

    const language = node.lang.slice(0, separator);
    const title = node.lang.slice(separator + 1);
    if (!title) return;

    parent.children.splice(index, 0, {
      type: "mdxJsxFlowElement",
      name: "div",
      attributes: [
        {
          type: "mdxJsxAttribute",
          name: "className",
          value: "remark-code-title",
        },
      ],
      children: [{ type: "text", value: title }],
    });
    node.lang = language;
  });

export default remarkCodeTitles;
