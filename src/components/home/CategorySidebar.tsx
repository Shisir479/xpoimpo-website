"use client";

import Link from "next/link";
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi";


// ✅ Remote টাইপ (exact backend শেপ যদি আগেই ডিফাইন করে থাকেন, সেটাই import করুন)
type RemoteSubCategory = { _id?: string; slug?: string; id?: string; name?: string; label?: string };
type RemoteCategory = {
  _id?: string; slug?: string; id?: string; name?: string; label?: string;
  children?: RemoteSubCategory[];
};

type UICategory = {
  id: string;
  slug: string;
  label: string;
  children?: { id: string; slug: string; label: string }[];
};

export default function CategorySidebar() {
  const { data: remoteCats, isSuccess } = useGetAllCategoryQuery();

  const cats: UICategory[] =
    isSuccess && Array.isArray(remoteCats) && remoteCats.length
      ? (remoteCats as RemoteCategory[]).map((c) => ({
          id: c._id ?? c.id ?? "",
          slug: c.slug ?? c._id ?? c.id ?? "",
          label: c.name ?? c.label ?? "Category",
          children: (c.children ?? []).map((sc) => ({
            id: sc._id ?? sc.id ?? "",
            slug: sc.slug ?? sc._id ?? sc.id ?? "",
            label: sc.name ?? sc.label ?? "Subcategory",
          })),
        }))
      : [];

  return (
    <aside className="hidden md:block md:col-span-3 lg:col-span-2">
      {cats.length > 0 ? (
        <div className="border rounded-lg overflow-hidden h-44 sm:h-56 md:h-64 lg:h-80 xl:h-96">
          <div className="px-3 bg-[#795548] py-2 font-medium border-b text-white">Categories</div>
          <ul className="divide-y">
            {cats.map((c) => (
              <li key={c.id} className="text-sm">
                <Link href={`/category?slug=${encodeURIComponent(c.slug)}`} className="block px-3 py-2 hover:bg-gray-50">
                  {c.label}
                </Link>
                {!!c.children?.length && (
                  <ul className="ml-4 border-l">
                    {c.children.map((sc) => (
                      <li key={sc.id}>
                        <Link
                          href={`/category?slug=${encodeURIComponent(sc.slug)}`}
                          className="block px-3 py-1.5 hover:bg-gray-50 text-[13px]"
                        >
                          {sc.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden h-44 sm:h-56 md:h-64 lg:h-80 xl:h-96">
          <div className="px-3 bg-[#795548] py-2 font-medium border-b text-white">Categories</div>
          <div className="p-4 animate-pulse">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-8 bg-gray-200 rounded mb-2" />
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
