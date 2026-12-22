import matter from "gray-matter";

// Source of every content file, by project-absolute path. Importing them
// rather than reading from disk enables hot-reload in development.
const sources = import.meta.glob<string>("/data/**/*.{md,mdx}", {
  // A Turbopack rule in next.config.mjs exports the raw text (for frontmatter)
  // for imports with the `?raw` query. Without it, the MDX loader would
  // compile each file into a component.
  query: "?raw",
  import: "default",
  eager: true,
});

// Frontmatter field types, and what they are loaded as
interface FieldTypes {
  string: string;
  number: number;
  boolean: boolean;
  // ISO 8601 string. Dates without a time are midnight UTC.
  date: string;
  list: string[];
}

type FieldType = keyof FieldTypes;

// Field names to types. Types ending in "?" are optional.
type Schema = Record<string, FieldType | `${FieldType}?`>;

type Frontmatter<S extends Schema> = {
  [K in keyof S as S[K] extends FieldType ? K : never]: FieldTypes[S[K] &
    FieldType];
} & {
  [
    K in keyof S as S[K] extends FieldType ? never : K
  ]?: S[K] extends `${infer T extends FieldType}?` ? FieldTypes[T] : never;
};

interface DocumentFields {
  // Path without the collection directory or extension, "nested/post"
  slug: string;
  // Path without the extension, "blog/nested/post"
  path: string;
  // Path relative to the data directory, "blog/nested/post.mdx"
  filePath: string;
}

type Document<S extends Schema> = Frontmatter<S> & DocumentFields;

const parseDate = (value: unknown): string | undefined => {
  // Unquoted YAML dates are parsed as Date objects, quoted ones as strings
  if (!(value instanceof Date) && typeof value !== "string") return undefined;
  const date = new Date(value);
  return isNaN(date.getTime()) ? undefined : date.toISOString();
};

// Returns undefined if the value doesn't match the type
const parseField = (type: FieldType, value: unknown) => {
  switch (type) {
    case "date":
      return parseDate(value);
    case "list":
      return Array.isArray(value) && value.every((v) => typeof v === "string")
        ? value
        : undefined;
    default:
      return typeof value === type ? value : undefined;
  }
};

const parseFrontmatter = <S extends Schema>(
  schema: S,
  data: Record<string, unknown>,
  filePath: string,
): Frontmatter<S> => {
  const fields: Record<string, unknown> = {};
  const errors: string[] = [];

  for (const [name, typeName] of Object.entries(schema)) {
    const type = typeName.replace("?", "") as FieldType;
    const value = data[name];

    if (value === undefined || value === null) {
      if (type === typeName) errors.push(`"${name}" is required`);
      continue;
    }

    fields[name] = parseField(type, value);
    if (fields[name] === undefined) {
      errors.push(
        `"${name}" must be a ${type}, but got ${JSON.stringify(value)}`,
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Invalid frontmatter in data/${filePath}:\n  - ${errors.join("\n  - ")}`,
    );
  }

  return fields as Frontmatter<S>;
};

// Paths relative to the data directory, shallowest first then by name. Anything
// starting with a dot is excluded.
const filePaths = Object.keys(sources)
  .map((key) => key.replace("/data/", "").split("/"))
  .filter((parts) => !parts.some((part) => part.startsWith(".")))
  .sort((a, b) => a.length - b.length || (a.join("/") < b.join("/") ? -1 : 1))
  .map((parts) => parts.join("/"));

const loadDocument = <S extends Schema>(
  filePath: string,
  schema: S,
): Document<S> => {
  const source = sources[`/data/${filePath}`];

  let file: matter.GrayMatterFile<string>;
  try {
    // Passing options skips gray-matter's cache, which would otherwise hide
    // invalid YAML the second time that a file is read
    file = matter(source, {});
  } catch (error) {
    throw new Error(`Invalid frontmatter in data/${filePath}: ${error}`, {
      cause: error,
    });
  }

  const docPath = filePath.replace(/\.mdx?$/, "").replace(/\/index$/, "");

  return {
    ...parseFrontmatter(schema, file.data, filePath),
    slug: docPath.replace(/^.+?\//, ""),
    path: docPath,
    filePath,
  };
};

/**
 * The body of a content file, without its frontmatter.
 *
 * @param filePath File path relative to the document directory
 */
export const loadBody = (filePath: string): string =>
  matter(sources[`/data/${filePath}`], {}).content;

/**
 * Load the files in the data directory whose path matches the pattern, and
 * validate their frontmatter against the schema
 */
export const loadCollection = <S extends Schema>(
  pattern: RegExp,
  schema: S,
): Document<S>[] =>
  filePaths
    .filter((filePath) => pattern.test(filePath))
    .map((filePath) => loadDocument(filePath, schema));
