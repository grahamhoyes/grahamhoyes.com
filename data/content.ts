import siteMetadata from "@/data/siteMetadata";
import { loadCollection } from "@/lib/content";
import { createSlug } from "@/lib/utils/titles";

const newestFirst = (a: { date: string }, b: { date: string }) => {
  if (a.date > b.date) return -1;
  if (a.date < b.date) return 1;
  return 0;
};

// Content types and their frontmatter. Field types: string, number, boolean,
// date, and list (of strings). Add "?" to make a field optional.

export const allBlogs = loadCollection(/^blog\/.+\.mdx?$/, {
  title: "string",
  date: "date",
  updated: "date?",
  tags: "list?",
  draft: "boolean?",
  summary: "string?",
  authors: "list?",
})
  // Exclude drafts
  .filter((post) => post.draft !== true)
  .sort(newestFirst);
export type Blog = (typeof allBlogs)[number];

export const allProjects = loadCollection(/^projects\/[^/]+\.md$/, {
  title: "string",
  imgSrc: "string",
  href: "string",
  linkText: "string",
  imageAnchor: "string?",
  order: "number?",
});
export type Project = (typeof allProjects)[number];

export const allAuthors = loadCollection(/^authors\/[^/]+\.mdx$/, {
  name: "string",
  avatar: "string",
  occupation: "string",
  email: "string",
  linkedin: "string",
  github: "string",
});
export type Author = (typeof allAuthors)[number];

export const allRecipes = loadCollection(/^recipes\/[^/]+\.mdx$/, {
  title: "string",
  date: "date",
  updated: "date?",
  description: "string",
  categories: "list",
  authors: "list?",
  thumbnail: "string?",
  serves: "string?",
  activeTime: "string?",
  totalTime: "string?",
}).sort(newestFirst);
export type Recipe = (typeof allRecipes)[number];

// Authors mapped by name
export const authors: { [key: string]: Author } = (() => {
  const authorMap = Object.fromEntries(
    allAuthors.map((author) => [author.name, author]),
  );
  authorMap["default"] = authorMap[siteMetadata.author];
  return authorMap;
})();

// Unique recipe categories, sorted by counts
export interface RecipeCategory {
  // Category, lower cased
  category: string;
  count: number;
  slug: string;
}

export const recipeCategories: RecipeCategory[] = (() => {
  const categoryCounts = allRecipes.reduce(
    (counts: Map<string, number>, recipe: Recipe) => {
      recipe.categories.forEach((category: string) => {
        const key = category.toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1);
      });
      return counts;
    },
    new Map<string, number>(),
  );

  return Array.from(categoryCounts.entries())
    .map(([category, count]) => ({
      category,
      count,
      slug: createSlug(category),
    }))
    .sort((a, b) => b.count - a.count);
})();

// Map from category slug to category
export const recipeCategoryMap = (() => {
  const categoryMap = new Map<string, RecipeCategory>();
  recipeCategories.forEach((category) => {
    categoryMap.set(category.slug, category);
  });
  return categoryMap;
})();
