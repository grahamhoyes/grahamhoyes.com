import {
  ComputedFields,
  defineDocumentType,
  makeSource,
} from "contentlayer2/source-files";
import path from "path";
import readingTime from "reading-time";

// Remark packages
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import {
  remarkExtractFrontmatter,
  remarkCodeTitles,
  remarkImgToJsx,
  extractTocHeadings,
} from "pliny/mdx-plugins/index.js";

// Rehype packages
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypeCitation from "rehype-citation";
import rehypePrismPlus from "rehype-prism-plus";
import rehypePresetMinify from "rehype-preset-minify";

const computedFields: ComputedFields = {
  readingTime: { type: "json", resolve: (doc) => readingTime(doc.body.raw) },
  slug: {
    type: "string",
    resolve: (doc) => doc._raw.flattenedPath.replace(/^.+?(\/)/, ""),
  },
  path: {
    type: "string",
    resolve: (doc) => doc._raw.flattenedPath,
  },
  filePath: {
    type: "string",
    resolve: (doc) => doc._raw.sourceFilePath,
  },
  toc: {
    type: "json",
    resolve: (doc) => extractTocHeadings(doc.body.raw),
  },
};

export const Blog = defineDocumentType(() => ({
  name: "Blog",
  filePathPattern: "blog/**/*.(md|mdx)",
  contentType: "mdx",
  fields: {
    title: { type: "string", required: true },
    date: { type: "date", required: true },
    updated: { type: "date" },
    tags: { type: "list", of: { type: "string" } },
    draft: { type: "boolean" },
    summary: { type: "string" },
    authors: { type: "list", of: { type: "string" } },
  },
  computedFields,
}));

export const Project = defineDocumentType(() => ({
  name: "Project",
  filePathPattern: "projects/*.md",
  contentType: "mdx",
  fields: {
    title: { type: "string", required: true },
    imgSrc: { type: "string", required: true },
    href: { type: "string", required: true },
    linkText: { type: "string", required: true },
    imageAnchor: { type: "string" },
    order: { type: "number" },
  },
  computedFields,
}));

export const Author = defineDocumentType(() => ({
  name: "Author",
  filePathPattern: "authors/*.mdx",
  contentType: "mdx",
  fields: {
    name: { type: "string", required: true },
    avatar: { type: "string", required: true },
    occupation: { type: "string", required: true },
    email: { type: "string", required: true },
    linkedin: { type: "string", required: true },
    github: { type: "string", required: true },
  },
  computedFields,
}));

export const Recipe = defineDocumentType(() => ({
  name: "Recipe",
  filePathPattern: "recipes/*.mdx",
  contentType: "mdx",
  fields: {
    title: { type: "string", required: true },
    date: { type: "date", required: true },
    updated: { type: "date" },
    description: { type: "string", required: true },
    categories: { type: "list", of: { type: "string" }, required: true },
    authors: { type: "list", of: { type: "string" } },
    thumbnail: { type: "string", required: false },
    serves: { type: "string", required: false },
    activeTime: { type: "string", required: false },
    totalTime: { type: "string", required: false },
  },
  computedFields,
}));

const root = process.cwd();

export default makeSource({
  contentDirPath: "data",
  documentTypes: [Blog, Project, Author, Recipe],
  mdx: {
    cwd: root,
    // Imports in MDX files are normally bundled into the compiled MDX, which
    // loses the "use client" boundary and breaks stateful components. Modules
    // listed here are instead read from variables provided by components/Mdx.tsx
    globals: {
      "components/RecipeYield": {
        varName: "RecipeYieldModule",
        namedExports: ["RecipeYield", "Scaled", "YieldToggle"],
        defaultExport: false,
      },
    },
    remarkPlugins: [
      remarkExtractFrontmatter,
      remarkGfm,
      remarkCodeTitles,
      remarkMath,
      remarkImgToJsx,
    ],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: "append",
        },
      ],
      rehypeKatex,
      [rehypeCitation, { path: path.join(root, "data") }],
      [rehypePrismPlus, { ignoreMissing: true }],
      rehypePresetMinify,
    ],
  },
});
