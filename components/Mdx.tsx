import type { MDXComponents, MDXContent } from "mdx/types";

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
  // webpack compiles every file that this import could match, except for those
  // starting with a dot, which are unpublished
  const { default: Content }: { default: MDXContent } = await import(
    /* webpackInclude: /\.mdx?$/ */
    `../data/${filePath}`
  );

  return <Content {...props} />;
};

export default MdxRenderer;
