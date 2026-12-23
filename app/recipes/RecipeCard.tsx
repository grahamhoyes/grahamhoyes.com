import Link from "next/link";
import Image from "next/image";
import { Recipe } from "@/data/content";
import { ArrowRightIcon } from "@heroicons/react/24/solid";
import { ClockIcon } from "@heroicons/react/24/outline";

import { createSlug, titleCase } from "@/lib/utils/titles";

interface RecipeCardProps {
  recipe: Recipe;
}

const RecipeCard = ({ recipe }: RecipeCardProps) => {
  const href = `/recipes/${recipe.slug}`;

  return (
    // Dark doesn't need a border, but it intentionally has one with the same color as the background
    // to prevent a layout shift when toggling theme
    <div className="relative flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-md dark:bg-dark-800 border border-light-100 dark:border-dark-800">
      {recipe.thumbnail && (
        <div className="h-48 w-full flex-shrink-0">
          <Image
            src={recipe.thumbnail}
            alt={recipe.title}
            width={300}
            height={200}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="flex flex-grow flex-col p-4">
        <h3 className="peer mb-2 text-xl font-semibold transition-colors hover:text-blue-600 dark:hover:text-blue-400">
          {/* The ::after overlay stretches this link over the whole card */}
          <Link href={href} className="after:absolute after:inset-0">
            {recipe.title}
          </Link>
        </h3>
        <p className="mb-4 flex-grow text-gray-600 dark:text-gray-300">
          {recipe.description}
        </p>
        {(recipe.activeTime || recipe.totalTime) && (
          <div className="mb-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-light-600 dark:text-dark-400">
            {recipe.activeTime && (
              <span className="inline-flex items-center gap-1">
                <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  <span className="font-medium">Active:</span>{" "}
                  {recipe.activeTime}
                </span>
              </span>
            )}
            {recipe.totalTime && (
              <span className="inline-flex items-center gap-1">
                <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  <span className="font-medium">Total:</span> {recipe.totalTime}
                </span>
              </span>
            )}
          </div>
        )}
        <div className="mb-4 flex flex-wrap gap-2">
          {recipe.categories.map((category) => (
            <Link
              key={category}
              href={`/recipes/category/${createSlug(category)}`}
              className="relative z-10 rounded bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-200 dark:bg-blue-200 dark:text-blue-800 dark:hover:bg-blue-300"
            >
              {titleCase(category)}
            </Link>
          ))}
        </div>
        <span
          aria-hidden="true"
          className="mt-auto inline-flex items-center text-blue-600 transition-colors peer-hover:text-blue-800 dark:text-blue-400 dark:peer-hover:text-blue-300"
        >
          View Recipe <ArrowRightIcon className="ml-1 h-4 w-4" />
        </span>
      </div>
    </div>
  );
};

export default RecipeCard;

interface CardListProps {
  recipes: Recipe[];
}

export const CardList = ({ recipes }: CardListProps) => (
  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
    {recipes.map((recipe) => (
      <RecipeCard key={recipe.slug} recipe={recipe} />
    ))}
  </div>
);
