"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

type Edge = { label: string; href?: string };
type Props = {
  left?: Edge;
  right?: Edge | null;
  className?: string;
  onPrev?: () => void;
  onNext?: () => void;
  showArrows?: boolean;
};

export default function FeatureMoreBar({
  left = { label: "Featured Products" },
  right,
  className = "",
}: Props) {
  return (
    <div
      className={`w-full mb-4 flex items-center justify-between ${className}`}
    >
      {/* Left Title */}
      <div>
        {left.href ? (
          <Link
            href={left.href}
            className="font-bold text-xl sm:text-2xl text-gray-900 hover:text-[#a855f7] transition-colors"
          >
            {left.label}
          </Link>
        ) : (
          <h2 className="font-bold text-xl sm:text-2xl text-gray-900">
            {left.label}
          </h2>
        )}
      </div>

      {/* Right Link */}
      {right && (
        <div>
          {right.href ? (
            <Link
              href={right.href}
              className="group flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-[#a855f7] transition-colors"
            >
              <span>{right.label}</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <span className="text-sm font-semibold text-gray-600">
              {right.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
