"use client";

import { createContext, ReactNode, useContext, useState } from "react";

interface YieldContextValue {
  base: number;
  options: number[];
  selected: number;
  setSelected: (value: number) => void;
}

const YieldContext = createContext<YieldContextValue | null>(null);

const useYield = () => {
  const context = useContext(YieldContext);
  if (!context) {
    throw new Error("Recipe yield components must be inside <RecipeYield>");
  }
  return context;
};

interface RecipeYieldProps {
  // The yield that amounts in the recipe are written for, selected by default
  base: number;
  // All yields that can be selected
  options: number[];
  children: ReactNode;
}

/**
 * Wraps a recipe whose amounts can be scaled to different yields
 */
export const RecipeYield = ({ base, options, children }: RecipeYieldProps) => {
  const [selected, setSelected] = useState(base);

  return (
    <YieldContext.Provider value={{ base, options, selected, setSelected }}>
      {children}
    </YieldContext.Provider>
  );
};

/**
 * Buttons to select the yield
 */
export const YieldToggle = ({ unit }: { unit: string }) => {
  const { options, selected, setSelected } = useYield();

  return (
    <span
      role="group"
      aria-label={`Number of ${unit}`}
      className="inline-flex overflow-hidden rounded-md border border-light-200 align-middle dark:border-dark-700"
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === selected}
          onClick={() => setSelected(option)}
          className={`px-3 py-0.5 text-sm font-medium transition-colors ${
            option === selected
              ? "bg-blue-600 text-white"
              : "hover:bg-blue-100 dark:hover:bg-dark-700"
          }`}
        >
          {option}
        </button>
      ))}
    </span>
  );
};

/**
 * An amount, written for the base yield and scaled to the selected one
 */
export const Scaled = ({ amount }: { amount: number }) => {
  const { base, selected } = useYield();

  // Round to at most 2 decimals, without trailing zeros
  return <>{Number(((amount * selected) / base).toFixed(2))}</>;
};
