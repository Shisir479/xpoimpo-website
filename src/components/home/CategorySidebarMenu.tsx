"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Sparkles } from "lucide-react";
import { useGetAllCategoryQuery, type RemoteCategory } from "@/redux/featured/category/categoryApi";

export default function CategorySidebarMenu({ ssrCategories }: { ssrCategories?: RemoteCategory[] }) {
  const { data: queryData } = useGetAllCategoryQuery(undefined, { skip: !!ssrCategories });
  const data = ssrCategories ?? queryData;

  const categories = useMemo(() => {
    const raw: RemoteCategory[] = Array.isArray(data) ? data : [];
    return raw.slice(0, 10);
  }, [data]);

  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
      {/* Top Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-5 py-3.5 flex items-center justify-between">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-gray-900 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#85e449]" />
          TOP CATEGORIES
        </h3>
      </div>

      {/* Category List */}
      <nav className="divide-y divide-gray-100">
        {categories.map((cat) => {
          const id = cat._id || cat.id || cat.slug || "";
          const name = cat.name || cat.label || "Category";
          const icon = (cat as any)?.icon?.url || (cat as any)?.image;

          return (
            <Link
              key={id}
              href={`/product-listing?category=${encodeURIComponent(cat.slug || id)}`}
              className="flex items-center justify-between px-5 py-3 text-sm text-gray-700 hover:text-[#85e449] hover:bg-gray-50/80 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                {icon ? (
                  <div className="relative w-5 h-5 flex-shrink-0">
                    <Image
                      src={icon}
                      alt={name}
                      fill
                      className="object-contain"
                      sizes="20px"
                    />
                  </div>
                ) : (
                  <div className="w-2 h-2 rounded-full bg-gray-300 group-hover:bg-[#85e449] transition-colors" />
                )}
                <span className="truncate font-medium">{name}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#85e449] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </Link>
          );
        })}

        <Link
          href="/product-listing"
          className="flex items-center justify-center py-2.5 text-xs font-bold text-[#1b263b] hover:text-[#85e449] hover:bg-gray-50 transition-colors"
        >
          VIEW ALL CATEGORIES +
        </Link>
      </nav>
    </div>
  );
}
