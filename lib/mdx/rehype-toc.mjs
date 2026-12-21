import { valueToEstree } from "estree-util-value-to-estree";
import { headingRank } from "hast-util-heading-rank";
import { toString } from "hast-util-to-string";
import { visit } from "unist-util-visit";

/**
 * Exports the document's headings as `toc`, for a table of contents. Must run
 * after rehype-slug, to link to the IDs it gives headings.
 *
 * Headings inside components are included, but not ones that components
 * render themselves.
 */
const rehypeToc = () => (tree) => {
  const toc = [];

  visit(tree, "element", (node) => {
    const depth = headingRank(node);
    const id = node.properties.id;
    if (!depth || !id) return;

    toc.push({ value: toString(node), url: `#${id}`, depth });
  });

  // Adds `export const toc = [...];` as the first element in the tree
  tree.children.unshift({
    type: "mdxjsEsm",
    value: "",
    data: {
      estree: {
        type: "Program",
        sourceType: "module",
        body: [
          {
            type: "ExportNamedDeclaration",
            declaration: {
              type: "VariableDeclaration",
              kind: "const",
              declarations: [
                {
                  type: "VariableDeclarator",
                  id: { type: "Identifier", name: "toc" },
                  init: valueToEstree(toc),
                },
              ],
            },
            specifiers: [],
            source: null,
            attributes: [],
          },
        ],
      },
    },
  });
};

export default rehypeToc;
