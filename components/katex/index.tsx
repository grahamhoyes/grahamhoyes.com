"use client";

import dynamic from "next/dynamic";

/**
 * Loads the KaTeX stylesheet. lib/mdx/rehype-katex-css.mjs adds this to content
 * that contains math.
 *
 * This has to be a dynamic import. Any page that renders MDX can load every
 * content file, so a regular CSS import in one would apply to all of them.
 */
const KatexStyles = dynamic(() => import("./Stylesheet"));

export default KatexStyles;
