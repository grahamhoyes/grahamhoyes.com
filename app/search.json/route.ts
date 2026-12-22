import { buildSearchIndex } from "@/lib/search";

// Written to out/search.json at build time, and fetched by the search dialog
export const dynamic = "force-static";

export const GET = () => Response.json(buildSearchIndex());
