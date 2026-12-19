import { useMDXComponent } from "next-contentlayer2/hooks";
import { MDXComponents } from "mdx/types";
import Image from "./Image";
import CustomLink from "./Link";
import TOCInline from "./TOCInline";
import Pre from "./Pre";
import { RecipeYield, Scaled, YieldToggle } from "./RecipeYield";

// Default component overrides
export const defaultMdxComponents: MDXComponents = {
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
};

// Values for the modules listed under `globals` in contentlayer.config.ts.
// Defined at module level to keep the reference stable for memoization.
const mdxGlobals = {
  RecipeYieldModule: { RecipeYield, Scaled, YieldToggle },
};

interface MDXRendererProps {
  // MDX source code as bundled javascript
  code: string;
  // Additional component overrides for customizing rendered output
  components?: MDXComponents;
  // Any other props the layout requires
  [key: string]: unknown;
}

/**
 * MDX render
 *
 * Given the MDX source as bundled javascript, get a memoized component
 */
export const MdxRenderer = ({
  code,
  components,
  ...rest
}: MDXRendererProps) => {
  const Component = useMDXComponent(code, mdxGlobals);

  return (
    <Component
      components={{ ...defaultMdxComponents, ...components }}
      {...rest}
    />
  );
};

export default MdxRenderer;
