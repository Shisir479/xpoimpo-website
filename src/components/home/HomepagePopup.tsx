"use client";

import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import Image from "next/image";

export default function HomepagePopup() {
  const { data: settings } = useGetSettingsQuery();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!settings?.enableHomepagePopup) return;

    const hasSeenPopup = sessionStorage.getItem("homepage-popup-seen");
    if (hasSeenPopup) {
      return;
    }

    const timer = setTimeout(() => {
      setIsVisible(true);
    }, settings.popupDelay || 3000);

    return () => clearTimeout(timer);
  }, [settings]);

  const handleClose = () => {
    setIsVisible(false);
    sessionStorage.setItem("homepage-popup-seen", "true");
  };

  if (!isVisible || !settings?.enableHomepagePopup) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 transition-all duration-300">
      <div className="bg-white shadow-2xl max-w-3xl w-full relative overflow-hidden flex flex-col md:flex-row min-h-[350px] md:min-h-[400px]">
        {/* Close Button - square and positioned at top right */}
        <button
          onClick={handleClose}
          className="absolute top-0 right-0 p-3 btn-cancel-custom z-10 transition-all duration-200 hover:opacity-90"
          aria-label="Close"
        >
          <X className="w-5 h-5 stroke-[3]" />
        </button>
        
        {/* Left Side: Image */}
        {settings.popupImage && (
          <div className="relative w-full md:w-1/2 min-h-[200px] md:min-h-full bg-gray-50">
            <Image
              src={settings.popupImage}
              alt="Popup Banner"
              fill
              className="object-contain"
              priority
            />
          </div>
        )}
        
        {/* Right Side: Text & Button */}
        <div className={`p-8 md:p-12 flex flex-col justify-center ${settings.popupImage ? 'w-full md:w-1/2' : 'w-full'}`}>
          <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight leading-tight">
            {settings.popupTitle}
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-6">
            {settings.popupDescription}
          </p>
          <button
            onClick={handleClose}
            className="w-full btn-primary-custom py-3 px-6 font-semibold transition-all duration-200 uppercase tracking-wider text-xs hover:opacity-90"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}