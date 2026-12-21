"use client";

import React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  Calendar,
  Clock,
  MapPin,
  Package,
  Send,
  Tag,
} from "lucide-react";
import { getFlagUrl } from "@/data/countries";

interface RfqCardProps {
  rfq: any;
  isVendor?: boolean;
  isAdmin?: boolean;
  userId?: string;
  onSubmitQuote?: (rfq: any) => void;
  ctaHref?: string;
}

function formatDate(dateVal?: string | Date) {
  if (!dateVal) return "";
  try {
    return new Date(dateVal).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function RfqCard({
  rfq,
  isVendor = false,
  isAdmin = false,
  userId,
  onSubmitQuote,
  ctaHref,
}: RfqCardProps) {
  const buyerCountryName =
    rfq.buyerCountry ||
    rfq.buyerId?.country ||
    rfq.buyerId?.address?.country ||
    "";
  const buyerCountryFlag = getFlagUrl(
    buyerCountryName,
    rfq.buyerCountryCode || rfq.buyerId?.countryCode,
    rfq.buyerCountryFlag || rfq.buyerId?.countryFlag
  );

  const rawCompany = rfq.buyerId?.companyName;
  const rawName = rfq.buyerId?.name;
  const buyerDisplayName =
    rawCompany && rawCompany !== "Hidden"
      ? rawCompany
      : rawName && rawName !== "Hidden"
      ? rawName
      : "Verified Buyer";

  const postedDate = formatDate(rfq.createdAt) || "Recent";
  const deadlineDate = formatDate(rfq.deadline);
  const destination =
    rfq.deliveryLocation && rfq.deliveryLocation !== "Hidden"
      ? rfq.deliveryLocation
      : buyerCountryName || "United States";

  const images: string[] = Array.isArray(rfq.images)
    ? rfq.images.filter(Boolean)
    : [];

  const alreadyQuoted =
    Array.isArray(rfq.proposals) &&
    rfq.proposals.some(
      (p: any) =>
        userId && String(p.vendorId?._id || p.vendorId) === String(userId)
    );
  const isQuoteDisabled =
    rfq.canSubmitQuotation === false || alreadyQuoted;

  const showContactRow =
    (isVendor || isAdmin) &&
    rfq.buyerId &&
    ((rfq.buyerId.contactNo && rfq.buyerId.contactNo !== "Hidden") ||
      (rfq.buyerId.email && rfq.buyerId.email !== "Hidden"));

  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-gray-200/90 shadow-xs hover:shadow-md hover:border-[#eb1c24]/40 transition-all duration-200 flex flex-col justify-between">
      {/* Top-Right Red RFQ Ribbon */}
      <div className="absolute top-0 right-0 bg-[#eb1c24] text-white text-[11px] sm:text-xs font-extrabold tracking-wider px-4 sm:px-5 py-1.5 rounded-bl-2xl shadow-xs z-10">
        RFQ
      </div>

      {/* Header Row */}
      <div className="px-4 sm:px-5 pt-4 pb-3 pr-16 sm:pr-20 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full overflow-hidden border border-gray-200 bg-slate-100 flex items-center justify-center shrink-0">
            {rfq.buyerId?.image ? (
              <img
                src={rfq.buyerId.image}
                alt={buyerDisplayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Building2 size={20} className="text-slate-600" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm sm:text-base font-extrabold text-gray-900 truncate">
                {buyerDisplayName}
              </span>
              <BadgeCheck
                size={16}
                className="text-white fill-[#eb1c24] shrink-0"
                aria-label="Verified Buyer"
              />
            </div>

            {buyerCountryName && (
              <div className="flex items-center gap-1.5 mt-0.5">
                {buyerCountryFlag && (
                  <img
                    src={buyerCountryFlag}
                    alt={buyerCountryName}
                    className="w-5 h-3.5 object-cover rounded-[2px] border border-gray-200 shrink-0"
                  />
                )}
                <span className="text-xs font-semibold text-gray-700 truncate">
                  {buyerCountryName}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-row sm:flex-col sm:items-end flex-wrap gap-x-4 gap-y-1 text-[11px] sm:text-xs shrink-0">
          <div className="flex items-center gap-1.5 text-gray-600 font-medium">
            <Clock size={13} className="text-gray-500 shrink-0" />
            <span>Posted: {postedDate}</span>
          </div>
          {deadlineDate ? (
            <div className="flex items-center gap-1.5 text-[#eb1c24] font-bold">
              <Calendar size={13} className="shrink-0" />
              <span>Deadline: {deadlineDate}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[#eb1c24] font-bold">
              <Calendar size={13} className="shrink-0" />
              <span>
                Target: {rfq.targetPrice ? `$${rfq.targetPrice}` : "Open"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Body Row */}
      <div className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row gap-3.5 items-start">
        {images.length > 0 ? (
          <a
            href={images[0]}
            target="_blank"
            rel="noopener noreferrer"
            className="relative w-full sm:w-28 h-40 sm:h-24 rounded-xl overflow-hidden border border-gray-200/80 bg-gray-50 shrink-0 group block"
          >
            <img
              src={images[0]}
              alt={rfq.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
            {images.length > 1 && (
              <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold">
                +{images.length - 1}
              </span>
            )}
          </a>
        ) : (
          <div className="w-full sm:w-28 h-24 rounded-xl border border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center gap-1 text-gray-400 shrink-0">
            <Package size={24} className="text-gray-300" />
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              {rfq.category || "RFQ"}
            </span>
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-1.5">
          <h3 className="text-base sm:text-lg font-extrabold leading-snug text-gray-900 line-clamp-2">
            <span className="text-[#eb1c24]">RFQ: </span>
            {rfq.title}
          </h3>

          <p className="text-xs sm:text-sm text-gray-600 line-clamp-3 leading-relaxed">
            {rfq.description}
          </p>

          {showContactRow && (
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold">
              {rfq.buyerId.contactNo && rfq.buyerId.contactNo !== "Hidden" && (
                <a
                  href={`tel:${rfq.buyerId.contactNo}`}
                  className="text-[#eb1c24] hover:underline flex items-center gap-1"
                >
                  <span>📞</span>
                  <span>{rfq.buyerId.contactNo}</span>
                </a>
              )}
              {rfq.buyerId.email && rfq.buyerId.email !== "Hidden" && (
                <a
                  href={`mailto:${rfq.buyerId.email}`}
                  className="text-gray-700 hover:text-[#eb1c24] hover:underline flex items-center gap-1 truncate"
                >
                  <span>✉️</span>
                  <span className="truncate">{rfq.buyerId.email}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Metrics + Action */}
      <div className="px-4 sm:px-5 py-3 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-4 flex-1 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <Package size={16} className="text-[#eb1c24] shrink-0" />
            <div className="min-w-0 leading-tight">
              <div className="text-[10px] text-gray-500">Quantity:</div>
              <div className="text-xs font-extrabold text-gray-900 truncate">
                {rfq.quantity} {rfq.unit || "Pcs"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin size={16} className="text-[#eb1c24] shrink-0" />
            <div className="min-w-0 leading-tight">
              <div className="text-[10px] text-gray-500">Destination:</div>
              <div className="text-xs font-extrabold text-gray-900 truncate">
                {destination}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <Tag size={16} className="text-[#eb1c24] shrink-0" />
            <div className="min-w-0 leading-tight">
              <div className="text-[10px] text-gray-500">
                {rfq.packaging ? "Packaging:" : "Target Price:"}
              </div>
              <div className="text-xs font-extrabold text-gray-900 truncate">
                {rfq.packaging
                  ? rfq.packaging
                  : rfq.targetPrice
                  ? `$${rfq.targetPrice}`
                  : "Negotiable"}
              </div>
            </div>
          </div>
        </div>

        {onSubmitQuote && isVendor ? (
          <button
            type="button"
            disabled={isQuoteDisabled}
            onClick={() => onSubmitQuote(rfq)}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition shrink-0 ${
              isQuoteDisabled
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-[#eb1c24] hover:bg-[#c71118] text-white shadow-xs cursor-pointer"
            }`}
          >
            <Send size={13} />
            <span>
              {rfq.canSubmitQuotation === false
                ? "Upgrade Tier to Quote"
                : alreadyQuoted
                ? "Already Quoted"
                : "Submit Quotation"}
            </span>
          </button>
        ) : ctaHref ? (
          <Link
            href={ctaHref}
            className="px-4 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition shrink-0"
          >
            <Send size={13} />
            <span>Submit Quotation</span>
          </Link>
        ) : (
          <div className="px-3.5 py-2 rounded-xl bg-red-50 text-[#eb1c24] text-xs font-bold text-center shrink-0">
            {rfq.proposalsCount || 0} Quotes Received
          </div>
        )}
      </div>
    </div>
  );
}

