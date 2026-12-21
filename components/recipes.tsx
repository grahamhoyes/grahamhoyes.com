import { ReactNode } from "react";
import { ClockIcon, UserGroupIcon } from "@heroicons/react/24/outline";
import { createSlug } from "@/lib/utils/titles";

interface RecipeMetaProps {
  serves?: string;
  activeTime?: string;
  totalTime?: string;
  className?: string;
}

export const RecipeMeta = ({
  serves,
  activeTime,
  totalTime,
  className = "",
}: RecipeMetaProps) => {
  if (!serves && !activeTime && !totalTime) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-light-600 dark:text-dark-400 ${className}`}
    >
      {activeTime && (
        <span className="inline-flex items-center gap-1">
          <ClockIcon className="h-4 w-4" aria-hidden="true" />
          <span>
            <span className="font-medium">Active:</span> {activeTime}
          </span>
        </span>
      )}
      {totalTime && (
        <span className="inline-flex items-center gap-1">
          <ClockIcon className="h-4 w-4" aria-hidden="true" />
          <span>
            <span className="font-medium">Total:</span> {totalTime}
          </span>
        </span>
      )}
      {serves && (
        <span className="inline-flex items-center gap-1">
          <UserGroupIcon className="h-4 w-4" aria-hidden="true" />
          <span>
            <span className="font-medium">Serves:</span> {serves}
          </span>
        </span>
      )}
    </div>
  );
};

interface IngredientsProps {
  children: ReactNode;
  title?: string;
}

export const Ingredients = ({ children, title }: IngredientsProps) => {
  title = title ?? "Ingredients";
  const slug = createSlug(title);

  return (
    <>
      <div className="lg:col-span-1">
        <div className="lg:sticky lg:top-10 lg:h-fit">
          <h2
            className="mt-0 mb-4 text-3xl font-bold leading-tight tracking-tight text-light-900 dark:text-dark-100"
            id={slug}
          >
            {title}
            <a href={"#" + slug} tabIndex={-1}>
              <span className="icon icon-link" />
            </a>
          </h2>
          <div className="text-base leading-relaxed">{children}</div>
        </div>
      </div>
      {/* Divider for mobile view */}
      <div className="relative mt-2 mb-4 py-4 lg:hidden">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-light-200 dark:border-dark-700" />
        </div>
      </div>
    </>
  );
};

interface StepsProps {
  children: ReactNode;
  title?: string;
}

export const Steps = ({ children, title }: StepsProps) => {
  title = title ?? "Steps";
  const slug = createSlug(title);

  return (
    <div className="mx-auto lg:col-span-2">
      <h2
        className="mt-0 mb-4 text-3xl font-bold leading-tight tracking-tight text-light-900 dark:text-dark-100"
        id={slug}
      >
        {title}
        <a href={"#" + slug} aria-hidden="true" tabIndex={-1}>
          <span className="icon icon-link" />
        </a>
      </h2>
      <div className="prose-headings:font-semibold prose-headings:text-dark-900 prose-p:text-base prose-p:leading-relaxed prose-ol:mt-4 prose-ol:list-decimal prose-ol:text-base prose-ol:leading-relaxed prose-ul:mt-4 prose-ul:list-disc prose-ul:text-base prose-ul:leading-relaxed dark:prose-headings:text-white">
        {children}
      </div>
    </div>
  );
};

interface VariantsProps {
  children: ReactNode;
  title?: string;
}

export const Variants = ({ children, title }: VariantsProps) => {
  title = title ?? "Variants";
  const slug = createSlug(title);

  return (
    <div className="mt-8 border-t border-light-200 pt-8 dark:border-dark-700 lg:col-span-3">
      <h2
        className="mt-0 mb-4 text-3xl font-bold text-light-900 dark:text-dark-100"
        id={slug}
      >
        {title}
        <a href={"#" + slug} aria-hidden="true" tabIndex={-1}>
          <span className="icon icon-link" />
        </a>
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </div>
  );
};

interface VariantProps {
  children: ReactNode;
  name: string;
}

export const Variant = ({ children, name }: VariantProps) => {
  const slug = createSlug(name);

  return (
    <div className="rounded-lg border border-light-200 px-5 py-4 dark:border-dark-700">
      <h3 className="mt-0 mb-2 text-xl font-semibold" id={slug}>
        {name}
        <a href={"#" + slug} aria-hidden="true" tabIndex={-1}>
          <span className="icon icon-link" />
        </a>
      </h3>
      <div className="text-base leading-relaxed prose-ul:my-0">{children}</div>
    </div>
  );
};
