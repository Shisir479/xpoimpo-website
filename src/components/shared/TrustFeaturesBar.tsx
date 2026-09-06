"use client";

export default function TrustFeaturesBar() {
  const features = [
    {
      id: "genuine",
      title: "100% Genuine",
      subtitle: "For all orders over ৳500",
      // Custom 100% matched Delivery Truck with speed lines icon
      icon: (
        <svg
          className="w-9 h-9 sm:w-10 sm:h-10 text-[#eb1c24] shrink-0"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Speed lines */}
          <path d="M4 16h6" />
          <path d="M2 22h8" />
          <path d="M6 28h4" />
          {/* Truck Body */}
          <path d="M12 12h18v22H12z" />
          {/* Cabin */}
          <path d="M30 18h8l5 6v10h-13V18z" />
          {/* Windows */}
          <path d="M30 20h7l3.5 4H30v-4z" />
          {/* Wheels */}
          <circle cx="18" cy="36" r="3.5" />
          <circle cx="37" cy="36" r="3.5" />
        </svg>
      ),
    },
    {
      id: "return",
      title: "90 Days Return",
      subtitle: "If goods have problems",
      // Custom 100% matched Return Package with circular arrows icon
      icon: (
        <svg
          className="w-9 h-9 sm:w-10 sm:h-10 text-[#eb1c24] shrink-0"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Return Arrows */}
          <path d="M15 10c7-5 18-3 23 4" />
          <path d="M38 7v7h-7" />
          <path d="M33 38c-7 5-18 3-23-4" />
          <path d="M10 41v-7h7" />
          {/* Money Bag / Box icon inside */}
          <path d="M12 21a4 4 0 0 1 4-4h1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1h1a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4v-7z" />
          <path d="M27 18h13v12H27z" />
          <path d="M33 18v12" />
        </svg>
      ),
    },
    {
      id: "payment",
      title: "Secure Payment",
      subtitle: "100% secure payment",
      // Custom 100% matched Card with Shield icon
      icon: (
        <svg
          className="w-9 h-9 sm:w-10 sm:h-10 text-[#eb1c24] shrink-0"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Credit Card */}
          <rect x="4" y="14" width="34" height="22" rx="3" />
          <path d="M4 22h34" />
          <path d="M10 30h8" />
          {/* Shield top-right */}
          <path d="M32 8l9 3v8c0 6-4 10-9 12-5-2-9-6-9-12v-8l9-3z" />
          <path d="M32 14v10" />
        </svg>
      ),
    },
    {
      id: "support",
      title: "24/7 Support",
      subtitle: "Ready to support customers",
      // Custom 100% matched Chat Bubble with Headset icon
      icon: (
        <svg
          className="w-9 h-9 sm:w-10 sm:h-10 text-[#eb1c24] shrink-0"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Background Chat Bubble */}
          <path d="M10 16a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v6a8 8 0 0 1-8 8h-4l-6 5v-5h-6a8 8 0 0 1-8-8v-6z" />
          {/* Foreground Chat with Headset */}
          <path d="M6 24a7 7 0 0 1 7-7h12a7 7 0 0 1 7 7v5a7 7 0 0 1-7 7h-3l-5 4v-4h-4a7 7 0 0 1-7-7v-5z" />
          <circle cx="14" cy="27" r="1.5" />
          <circle cx="20" cy="27" r="1.5" />
          <path d="M22 28a4 4 0 0 1-4 3" />
        </svg>
      ),
    },
  ];

  return (
    <div className="w-full bg-[#fdfdfd] border-t border-b border-gray-200/80 py-8 sm:py-10 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {features.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 p-2 sm:p-0 transition-transform duration-200 hover:-translate-y-0.5"
            >
              {/* Feature Icon */}
              <div className="shrink-0">{item.icon}</div>

              {/* Feature Content */}
              <div className="flex flex-col">
                <h4 className="text-[15px] sm:text-base font-bold text-gray-900 leading-snug font-sans">
                  {item.title}
                </h4>
                <p className="text-xs sm:text-[13px] text-gray-500 font-normal mt-0.5 leading-tight">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
