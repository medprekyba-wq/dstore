"use client";

import type React from "react";
import { XIcon, SearchIcon } from "@/assets/icons";

interface CustomSearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  iconClassName?: string;
  clearButtonClassName?: string;
}

const CustomSearchBox = ({
  value,
  onChange,
  onSubmit,
  placeholder = "Search products...",
  className = "p-10 pb-1",
  inputClassName = "flex h-[56px] w-full items-center rounded-lg border border-gray-3 pl-12 pr-6 outline-hidden duration-300 focus:border-primary",
  iconClassName = "absolute left-0 top-0 w-[56px] h-[56px] flex items-center justify-center p-5",
  clearButtonClassName = "absolute right-0 top-0 w-[56px] h-[56px] flex items-center justify-center p-5",
}: CustomSearchBoxProps) => {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onSubmit();
  };

  return (
    <div className={className}>
      <form onSubmit={handleSubmit} className="relative top-0 z-999">
        <input
          type="search"
          maxLength={200}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label="Search products"
          className={inputClassName}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        <button type="submit" className={iconClassName} title="Submit search" aria-label="Submit search">
          <SearchIcon width={24} height={24} />
        </button>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange("")}
            className={clearButtonClassName}
            title="Clear search"
            aria-label="Clear search"
          >
            <XIcon width={20} height={20} />
          </button>
        )}
      </form>
    </div>
  );
};

export default CustomSearchBox;
