import { useEffect, useState } from "react";
import SingleProductResult, { type ProductSearchHit } from "./SingleProductResult";

interface ResultsProps {
  query: string;
  delay: number;
  setSearchModalOpen: (open: boolean) => void;
}

type SearchState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; products: ProductSearchHit[] };

const Results = ({ query, delay, setSearchModalOpen }: ResultsProps) => {
  const [state, setState] = useState<SearchState>({ status: "loading" });
  const isPopular = query === "";

  useEffect(() => {
    const controller = new AbortController();
    const search = async () => {
      try {
        const response = await fetch("/api/products/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query }),
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Search failed");
        const data = await response.json();
        if (!Array.isArray(data.products)) throw new Error("Invalid search response");
        if (!controller.signal.aborted) {
          setState({ status: "ready", products: data.products });
        }
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    };

    const timer = delay > 0 ? window.setTimeout(search, delay) : undefined;
    if (delay === 0) void search();

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, delay]);

  if (state.status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center w-full min-h-[300px] py-10 text-center" role="status">
        <div className="w-12 h-12 border-4 border-gray-2 rounded-full animate-spin border-t-blue border-solid mb-4"></div>
        <p className="text-dark font-medium text-lg">Searching...</p>
      </div>
    );
  }

  if (state.status === "error") {
    return <p role="alert" className="w-full text-center text-red">Unable to load products. Please try again.</p>;
  }

  if (state.products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center w-full min-h-[300px] py-10 text-center">
        <div className="mb-4 text-gray-300 px-10">
          <svg
            className="w-20 h-20 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
            ></path>
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-dark mb-2">No results found</h3>
        <p className="text-body max-w-xs mx-auto">
          {isPopular ? "There are no active products to display." : "We couldn't find any products matching your search. Try using different keywords."}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full px-4">
      <div className="mb-8">
        <h2 className="mb-4 text-lg font-medium uppercase text-dark border-b border-gray-2 pb-2">
          {isPopular ? "Popular Products" : "Products"}
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {state.products.map((hit) => (
            <SingleProductResult
              key={hit.id}
              hit={hit}
              setSearchModalOpen={setSearchModalOpen}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Results;
