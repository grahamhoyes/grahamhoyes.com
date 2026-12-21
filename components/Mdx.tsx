import type { MDXComponents, MDXContent } from "mdx/types";

// Compiles every content file, except for unpublished ones (anything starting
// with a dot)
const contentFiles = import.meta.glob<MDXContent>(
  ["/data/**/*.{md,mdx}", "!/data/**/.*", "!/data/**/.*/**"],
  { import: "default" },
);

interface MDXRendererProps {
  // Path of the MDX file, relative to the data directory
  filePath: string;
  // Additional component overrides for customizing rendered output
  components?: MDXComponents;
  // Any other props the content requires
  [key: string]: unknown;
}

/**
 * Render an MDX file from the data directory
 */
export const MdxRenderer = async ({ filePath, ...props }: MDXRendererProps) => {
  const loadContent = contentFiles[`/data/${filePath}`];
  if (!loadContent) throw new Error(`No compiled content for data/${filePath}`);

  const Content = await loadContent();

  return <Content {...props} />;
};

export default MdxRenderer;
