"use client";

import Link from "next/link";
import Image from "next/image";
import { Facebook, Youtube, MapPin, Mail, Phone, ArrowRight } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";

export default function Footer() {
  const appStoreUrl =
    "https://res.cloudinary.com/dtges64tg/image/upload/w_120,h_40,f_auto,q_auto/v1759399126/appstore_waa00a.png";
  const googlePlayUrl =
    "https://res.cloudinary.com/dtges64tg/image/upload/w_120,h_40,f_auto,q_auto/v1759399057/googleplay_kxh8bu.png";

  const currentUser = useAppSelector(selectCurrentUser);
  const isLoggedIn = Boolean(currentUser?.id);
  const { data: settings } = useGetSettingsQuery();
  const sellerHref = "https://admin.milkomart.com/auth/register";

  return (
    <footer className="bg-section-custom-color text-white pt-16 pb-8 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">

          {/* Column 1: Brand Info */}
          <div className="flex flex-col space-y-6">
            <div>
              {settings?.logo ? (
                <Image
                  src={settings.logo}
                  alt="Milko Logo"
                  width={140}
                  height={45}
                  className="h-10 w-auto mb-4 brightness-100 contrast-125"
                />
              ) : (
                <h2 className="text-3xl font-extrabold text-[#85e449] mb-4 tracking-wider">Milko</h2>
              )}
              <p className="text-sm text-white leading-relaxed mb-6">
                Fresh and premium dairy products delivered right to your doorstep. Experience quality like never before.
              </p>
            </div>

            {/* App Downloads */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-white">Download Our App</div>
              <div className="flex flex-wrap gap-3">
                <a href="#" className="hover:opacity-85 transition-opacity">
                  <Image
                    src={appStoreUrl}
                    alt="Download on the App Store"
                    width={120}
                    height={40}
                    className="rounded shadow"
                  />
                </a>
                <a href="#" className="hover:opacity-85 transition-opacity">
                  <Image
                    src={googlePlayUrl}
                    alt="Get it on Google Play"
                    width={120}
                    height={40}
                    className="rounded shadow"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Contact Info */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold text-lg tracking-wide uppercase">Contact Info</h3>
            <div className="w-10 h-[2px] bg-[#85e449] mt-2 mb-6"></div>

            <ul className="space-y-4 text-sm text-white">
              <li className="flex items-start gap-3">
                <div className="mt-0.5 p-2 bg-[#2a3a54] rounded text-white flex-shrink-0">
                  <MapPin className="w-4 h-4 text-[#85e449]" />
                </div>
                <span className="leading-relaxed text-white">
                  {settings?.contactAndSocial?.address || 'Pyramid Multi Products Industries Ltd. Fatehpur, Feni'}
                </span>
              </li>

              <li className="flex items-center gap-3">
                <div className="p-2 bg-[#2a3a54] rounded text-white flex-shrink-0">
                  <Mail className="w-4 h-4 text-[#85e449]" />
                </div>
                <a
                  href={`mailto:${settings?.contactAndSocial?.email || 'contact@milko.com'}`}
                  className="text-white hover:text-[#85e449] transition-colors truncate"
                >
                  {settings?.contactAndSocial?.email || 'contact@milko.com'}
                </a>
              </li>

              <li className="flex items-start gap-3">
                <div className="mt-0.5 p-2 bg-[#2a3a54] rounded text-white flex-shrink-0">
                  <Phone className="w-4 h-4 text-[#85e449]" />
                </div>
                <div className="flex flex-col">
                  <a href={`tel:${settings?.contactAndSocial?.phone}`} className="text-white hover:text-[#85e449] transition-colors">
                    {settings?.contactAndSocial?.phone || '+88 01810-185636'}
                  </a>
                  <span className="text-xs text-white/80 mt-0.5">Hotline Support</span>
                </div>
              </li>
            </ul>

            {/* Social Media Icons */}
            <div className="flex flex-wrap gap-2 mt-6">
              {settings?.contactAndSocial?.facebookUrl?.map((url, index) => (
                <a
                  key={index}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 bg-[#2a3a54] hover:bg-[#85e449] hover:text-white rounded flex items-center justify-center text-white transition-all duration-200"
                  title={`Facebook Page ${index + 1}`}
                >
                  <Facebook className="w-4 h-4" />
                </a>
              ))}
              {settings?.contactAndSocial?.youtubeUrl?.[0] && (
                <a
                  href={settings.contactAndSocial.youtubeUrl[0]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 bg-[#2a3a54] hover:bg-red-600 hover:text-white rounded flex items-center justify-center text-white transition-all duration-200"
                  title="YouTube Channel"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Column 3: My Account */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold text-lg tracking-wide uppercase">My Account</h3>
            <div className="w-10 h-[2px] bg-[#85e449] mt-2 mb-6"></div>

            <ul className="space-y-3 text-sm text-white">
              <li>
                <Link href="/faqs-page" className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> FAQs
                </Link>
              </li>
              <li>
                <Link href={sellerHref} className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> Become a Seller
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Services */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold text-lg tracking-wide uppercase">Services</h3>
            <div className="w-10 h-[2px] bg-[#85e449] mt-2 mb-6"></div>

            <ul className="space-y-3 text-sm text-white">
              <li>
                <Link href="/product-listing" className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> Shop
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> {settings?.returnPolicy?.title || 'Return & Exchange'}
                </Link>
              </li>
              <li>
                <a href="#" className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> Search Products
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Information */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold text-lg tracking-wide uppercase">Information</h3>
            <div className="w-10 h-[2px] bg-[#85e449] mt-2 mb-6"></div>

            <ul className="space-y-3 text-sm text-white">
              <li>
                <Link href="/about" className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> About Us
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-white hover:text-[#85e449] hover:translate-x-1 transition-all inline-flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#85e449]" /> {settings?.privacyPolicy?.title || 'Privacy Policy'}
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-gray-800 text-center flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white">
          <p className="text-white">
            © {new Date().getFullYear()} Pyramid Multi Products Industries Ltd. All rights reserved.
          </p>
          <p className="text-white">
            Design & Developed by <span className="text-white font-bold">WebQ Team</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
