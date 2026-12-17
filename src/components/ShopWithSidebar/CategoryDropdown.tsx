"use client";

import { SidebarChevronDownIcon } from "@/assets/icons";
import { Category } from "@prisma/client";
import {
  Fragment,
  useState,
} from "react";
import {
  usePathname,
  useRouter,
} from "next/navigation";

type CategoryWithCount =
  Category & {
    productCount: number;
    directProductCount?: number;
  };

type PropsType = {
  categories: CategoryWithCount[];

  searchParams: {
    category?: string;
    sizes?: string;
    colors?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  };
};

const CategoryDropdown = ({
  categories,
  searchParams = {},
}: PropsType) => {
  const [isOpen, setIsOpen] =
    useState(true);

  const router = useRouter();
  const pathname = usePathname();

  // =====================================================
  // SELECTED CATEGORIES
  // =====================================================

  const selectedCategories =
    searchParams.category
      ?.split(",")
      .filter(Boolean) || [];

  // =====================================================
  // CATEGORY TREE
  // =====================================================

  const level1Categories =
    categories.filter(
      (category) =>
        category.parentId === null
    );

  const getChildren = (
    parentId: number
  ) =>
    categories.filter(
      (category) =>
        category.parentId ===
        parentId
    );

  // Keep the active category branch open after navigation or remount.
  const activeRootIds = new Set<number>();
  for (const category of categories) {
    if (!selectedCategories.includes(category.slug)) continue;
    let root = category;
    const visited = new Set<number>();
    while (root.parentId !== null && !visited.has(root.id)) {
      visited.add(root.id);
      const parent = categories.find((item) => item.id === root.parentId);
      if (!parent) break;
      root = parent;
    }
    if (root.parentId === null) activeRootIds.add(root.id);
  }

  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(
    () => new Set<number>()
  );
  const [collapsedCategories, setCollapsedCategories] = useState<Set<number>>(
    () => new Set<number>()
  );

  const isCategoryExpanded = (id: number) =>
    !collapsedCategories.has(id) &&
    (expandedCategories.has(id) || activeRootIds.has(id));

  const toggleCategory = (id: number) => {
    if (isCategoryExpanded(id)) {
      setExpandedCategories((previous) => {
        const next = new Set(previous);
        next.delete(id);
        return next;
      });
      setCollapsedCategories((previous) => new Set(previous).add(id));
    } else {
      openCategory(id);
    }
  };

  const openCategory = (id: number) => {
    setCollapsedCategories((previous) => {
      const next = new Set(previous);
      next.delete(id);
      return next;
    });
    setExpandedCategories((previous) => new Set(previous).add(id));
  };

  // =====================================================
  // CATEGORY FILTER
  // =====================================================

  const handleCategory = (
    categorySlug: string,
    isChecked: boolean
  ) => {
    const params =
      new URLSearchParams();

    /*
     * Preserve existing search params.
     */
    Object.entries(
      searchParams
    ).forEach(
      ([key, value]) => {
        if (value) {
          params.set(
            key,
            value
          );
        }
      }
    );

    const currentCategories =
      params
        .get("category")
        ?.split(",")
        .filter(Boolean) || [];

    let updatedCategories: string[];

    if (isChecked) {
      updatedCategories = Array.from(
        new Set([
          ...currentCategories,
          categorySlug,
        ])
      );
    } else {
      updatedCategories =
        currentCategories.filter(
          (slug) =>
            slug !==
            categorySlug
        );
    }

    if (
      updatedCategories.length > 0
    ) {
      params.set(
        "category",
        updatedCategories.join(",")
      );
    } else {
      params.delete(
        "category"
      );
    }

    const query =
      params.toString();

    router.replace(
      query
        ? `${pathname}?${query}`
        : pathname,
      {
        scroll: false,
      }
    );
  };

  if (!categories.length) {
    return null;
  }

  // =====================================================
  // CATEGORY ROW
  // =====================================================

  const renderCategory = (
    category: CategoryWithCount,
    level: 1 | 2 | 3
  ) => {
    const isChecked =
      selectedCategories.includes(
        category.slug
      );

    const hasChildren = level === 1 && getChildren(category.id).length > 0;
    const isExpanded = isCategoryExpanded(category.id);

    return (
      <div key={category.id} className="flex items-center gap-2">
        {level === 1 && (
          hasChildren ? (
            <button
              type="button"
              className="w-4 shrink-0 text-center text-dark hover:text-blue"
              aria-expanded={isExpanded}
              aria-label={`${isExpanded ? "Collapse" : "Expand"} ${category.title}`}
              onClick={() => toggleCategory(category.id)}
            >
              {isExpanded ? "−" : "+"}
            </button>
          ) : (
            <span className="w-4 shrink-0" aria-hidden="true" />
          )
        )}
      <label
        htmlFor={`category-${category.id}`}
        key={category.id}
        className="group flex flex-1 min-w-0 cursor-pointer items-center justify-start gap-2 hover:text-blue"
        style={{
          paddingLeft:
            `${(level - 1) * 18}px`,
        }}
      >
        <input
          id={`category-${category.id}`}
          type="checkbox"
          className="sr-only peer"
          checked={isChecked}
          onChange={(e) => {
            if (hasChildren) {
              openCategory(category.id);
            }
            handleCategory(category.slug, e.target.checked);
          }}
        />

        {/* hierarchy marker */}
        {level > 1 && (
          <span className="text-gray-400">
            └─
          </span>
        )}

        <span
          className={`flex-1 text-base font-normal peer-checked:text-blue ${
            level === 1
              ? "font-medium"
              : ""
          }`}
        >
          {category.title}
        </span>

        <span className="peer-checked:text-white peer-checked:bg-blue bg-gray-2 inline-flex rounded-[30px] text-custom-xs px-2 ease-out duration-200 group-hover:text-white group-hover:bg-blue">
          {category.productCount}
        </span>
      </label>
      </div>
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="bg-white rounded-lg">

      {/* Header */}
      <button
        type="button"
        onClick={() =>
          setIsOpen(
            !isOpen
          )
        }
        className={`cursor-pointer flex items-center justify-between py-3 pl-6 pr-5.5 w-full ${
          isOpen
            ? "shadow-filter"
            : ""
        }`}
      >
        <span className="text-dark">
          Category
        </span>

        <SidebarChevronDownIcon
          className={`text-dark ease-out duration-200 ${
            isOpen
              ? "rotate-180"
              : ""
          }`}
        />
      </button>

      {/* Category tree */}
      <div
        className="flex flex-col gap-3 px-6 py-5"
        hidden={!isOpen}
      >
        {level1Categories.map(
          (level1) => {
            const level2Categories =
              getChildren(
                level1.id
              );

            return (
              <Fragment
                key={
                  level1.id
                }
              >
                {/* LEVEL 1 */}
                {renderCategory(
                  level1,
                  1
                )}

                {/* LEVEL 2 */}
                {isCategoryExpanded(level1.id) && level2Categories.map(
                  (level2) => {
                    const level3Categories =
                      getChildren(
                        level2.id
                      );

                    return (
                      <Fragment
                        key={
                          level2.id
                        }
                      >
                        {renderCategory(
                          level2,
                          2
                        )}

                        {/* LEVEL 3 */}
                        {level3Categories.map(
                          (
                            level3
                          ) =>
                            renderCategory(
                              level3,
                              3
                            )
                        )}
                      </Fragment>
                    );
                  }
                )}
              </Fragment>
            );
          }
        )}
      </div>
    </div>
  );
};

export default CategoryDropdown;