"use client";

import { XIcon } from "@/assets/icons";
import { useEffect, useRef, useState } from "react";
import Results from "./Results";
import CustomSearchBox from "./CustomSearch";

interface GlobalSearchModalProps {
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
}

const SearchContent = ({ setSearchModalOpen }: Pick<GlobalSearchModalProps, "setSearchModalOpen">) => {
  const [search, setSearch] = useState({ value: "", revision: 0, immediate: true });

  const handleChange = (value: string) => {
    setSearch((previous) => ({
      value,
      revision: previous.revision + 1,
      immediate: !value.trim(),
    }));
  };

  const handleSubmit = () => {
    setSearch((previous) => ({
      ...previous,
      revision: previous.revision + 1,
      immediate: true,
    }));
  };

  return (
    <>
      <CustomSearchBox
        value={search.value}
        onChange={handleChange}
        onSubmit={handleSubmit}
        placeholder="Search products..."
        className="p-10 pb-7 border-b border-gray-3"
        inputClassName="flex h-[56px] w-full items-center rounded-lg border border-gray-3 pl-12 pr-14 outline-hidden duration-300 focus:border-primary"
        iconClassName="absolute left-0 top-0 w-[56px] h-[56px] flex items-center justify-center p-5"
      />
      <div className="bg-white p-10 pt-7.5">
        <div className="flex flex-wrap -mx-4">
          {/* Remount on each query so stale results cannot return after clearing. */}
          <Results
            key={search.revision}
            query={search.value.trim()}
            delay={search.immediate ? 0 : 300}
            setSearchModalOpen={setSearchModalOpen}
          />
        </div>
      </div>
    </>
  );
};

const GlobalSearchModal = ({ searchModalOpen, setSearchModalOpen }: GlobalSearchModalProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchModalOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setSearchModalOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSearchModalOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [searchModalOpen, setSearchModalOpen]);

  return searchModalOpen ? (
    <div
      className="backdrop-filter-sm visible fixed left-0 top-0 z-99999 flex min-h-screen w-full justify-center bg-[#000]/40 px-4 py-8 sm:px-8"
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Product search"
        className="relative w-full max-w-4xl transition-all transform scale-100 bg-white shadow-7 rounded-3xl"
      >
        <button
          type="button"
          onClick={() => setSearchModalOpen(false)}
          aria-label="Close search"
          className="text-body absolute -right-5 -top-5 z-9999 flex h-11.5 w-11.5 items-center border-gray-3 justify-center rounded-full border-2 border-stroke bg-white hover:text-dark"
        >
          <XIcon width={24} height={24} />
        </button>

        <div className="h-auto max-h-[calc(100vh-70px)] overflow-y-auto rounded-b-[15px]">
          <SearchContent setSearchModalOpen={setSearchModalOpen} />
        </div>
      </div>
    </div>
  ) : null;
};

export default GlobalSearchModal;
