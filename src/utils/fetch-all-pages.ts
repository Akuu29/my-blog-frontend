import type Result from "./result";
import type { ErrorResponse } from "../types/error-response";
import type { PagedBody } from "../types/paged-body";
import type { Pagination } from "../types/pagination";

// Largest page the API accepts
const MAX_PER_PAGE = 100;

// Reads every page of a list, for lists that are shown whole (categories, tags). Throws the error of a failed page
export async function fetchAllPages<T>(
  fetchPage: (pagination: Pagination) => Promise<Result<PagedBody<T>, ErrorResponse>>,
): Promise<Array<T>> {
  const items: Array<T> = [];
  for (;;) {
    const result = await fetchPage({ offset: items.length, perPage: MAX_PER_PAGE });
    if (result.isErr()) throw result.unwrap();
    const page = result.unwrap() as PagedBody<T>;
    items.push(...page.items);
    // The empty page check stops the loop if the total changes while reading
    if (!page.hasNext || page.items.length === 0) return items;
  }
}
