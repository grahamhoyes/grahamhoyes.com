import fs from "node:fs";
import path from "node:path";

import { imageSize } from "image-size";
import { visit } from "unist-util-visit";

/**
 * Converts markdown images of files in the public directory to the Image
 * component, with their dimensions
 */
const remarkImgToJsx = () => (tree) => {
  visit(
    tree,
    (node) =>
      node.type === "paragraph" &&
      node.children.some((child) => child.type === "image"),
    (node) => {
      const index = node.children.findIndex((child) => child.type === "image");
      const image = node.children[index];

      const file = path.join(process.cwd(), "public", image.url);
      if (!fs.existsSync(file)) return;

      const { width, height } = imageSize(fs.readFileSync(file));

      node.children[index] = {
        type: "mdxJsxFlowElement",
        name: "Image",
        attributes: [
          { type: "mdxJsxAttribute", name: "alt", value: image.alt },
          { type: "mdxJsxAttribute", name: "src", value: image.url },
          { type: "mdxJsxAttribute", name: "width", value: width },
          { type: "mdxJsxAttribute", name: "height", value: height },
        ],
        children: [],
      };
      // Renders as a div, since an image can't be inside a paragraph
      node.type = "div";
    },
  );
};

export default remarkImgToJsx;
