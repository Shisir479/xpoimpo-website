"use client";

import React, { useState, useRef, useEffect } from "react";
import { COUNTRIES, CountryOption } from "@/data/countries";
import { ChevronDown, Search, Globe } from "lucide-react";

interface CountryFlagSelectProps {
  value: string; // country name
  onChange: (country: CountryOption) => void;
  required?: boolean;
  label?: string;
  placeholder?: string;
  className?: string;
}

export default function CountryFlagSelect({
  value,
  onChange,
  required = true,
  label = "Buyer Country & Flag",
  placeholder = "Select your country",
  className = "",
}: CountryFlagSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = COUNTRIES.find(
    (c) => c.name.toLowerCase() === (value || "").trim().toLowerCase()
  );

  const filtered = COUNTRIES.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
  });

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="text-xs font-bold text-gray-700 block mb-1">
          {label} {required && <span className="text-[#eb1c24]">*</span>}
        </label>
      )}

      {/* Hidden native input so HTML form validation enforces required selection */}
      <input
        type="text"
        required={required}
        value={selected ? selected.name : ""}
        onChange={() => {}}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-white text-left flex items-center justify-between gap-2 focus:outline-none focus:border-[#eb1c24] hover:border-gray-300 transition text-xs sm:text-sm"
      >
        {selected ? (
          <span className="flex items-center gap-2.5 min-w-0">
            <img
              src={selected.flag}
              alt={`${selected.name} flag`}
              className="w-5 h-3.5 object-cover rounded-[2px] border border-gray-200 shrink-0"
            />
            <span className="font-semibold text-gray-900 truncate">
              {selected.name}
            </span>
            <span className="text-[10px] font-bold uppercase text-gray-400">
              ({selected.code})
            </span>
          </span>
        ) : (
          <span className="flex items-center gap-2 text-gray-400">
            <Globe size={15} className="text-gray-400 shrink-0" />
            <span>{placeholder}</span>
          </span>
        )}
        <ChevronDown
          size={16}
          className={`text-gray-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-gray-100 flex items-center gap-2 bg-gray-50/70">
            <Search size={14} className="text-gray-400 shrink-0 ml-1" />
            <input
              type="text"
              autoFocus
              placeholder="Search country..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-xs outline-none text-gray-800 placeholder-gray-400 py-1"
            />
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <div className="p-3 text-center text-xs text-gray-400">
                No matching country found
              </div>
            ) : (
              filtered.map((country) => {
                const isSelected = selected?.code === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => {
                      onChange(country);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs hover:bg-red-50/60 transition ${
                      isSelected ? "bg-red-50 font-bold text-[#eb1c24]" : "text-gray-700"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={country.flag}
                        alt={`${country.name} flag`}
                        className="w-5 h-3.5 object-cover rounded-[2px] border border-gray-200 shrink-0"
                        loading="lazy"
                      />
                      <span className="truncate">{country.name}</span>
                    </span>
                    <span className="text-[10px] uppercase text-gray-400 font-mono">
                      {country.code}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

