import type { MDXComponents } from "mdx/types";

import Image from "@/components/Image";
import KatexStyles from "@/components/katex";
import CustomLink from "@/components/Link";
import Pre from "@/components/Pre";
import TOCInline from "@/components/TOCInline";

// Default components for all MDX files
const components: MDXComponents = {
  Image,
  KatexStyles,
  TOCInline,
  a: CustomLink,
  pre: Pre,
};

export const useMDXComponents = (): MDXComponents => components;
