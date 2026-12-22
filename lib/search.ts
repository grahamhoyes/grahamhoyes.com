import { allBlogs, allRecipes } from "@/data/content";
import { titleCase } from "@/lib/utils/titles";

export interface SearchEntry {
  id: string;
  title: string;
  href: string;
  section: "Blog" | "Recipes";
  subtitle?: string;
  // Searched along with the title and subtitle, but not shown
  keywords: string[];
}

export const buildSearchIndex = (): SearchEntry[] => [
  ...allBlogs.map((post): SearchEntry => ({
    id: post.path,
    title: post.title,
    href: `/${post.path}`,
    section: "Blog",
    subtitle: post.summary,
    keywords: post.tags ?? [],
  })),
  ...allRecipes.map((recipe): SearchEntry => ({
    id: recipe.path,
    title: recipe.title,
    href: `/${recipe.path}`,
    section: "Recipes",
    subtitle: recipe.description.trim(),
    keywords: recipe.categories.map(titleCase),
  })),
];
