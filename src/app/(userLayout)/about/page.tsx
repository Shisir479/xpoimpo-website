// src/app/(userLayout)/about/page.tsx
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Package,
  ShoppingBag,
  Users,
  Store,
  Leaf,
  Shield,
  Rocket,
  Smile,
} from "lucide-react";

export const metadata = {
  title: "About — Milko",
  description:
    "Learn about Milko — your neighborhood food & beverage destination bringing fresh flavors and quality treats to your doorstep.",
};

function Stat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card className="border-gray-200">
      <CardContent className="p-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg grid place-items-center bg-gray-50">
          {icon}
        </div>
        <div>
          <div className="text-2xl font-extrabold tracking-tight">{value}</div>
          <div className="text-sm text-gray-500">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function ValueCard({
  icon,
  title,
  text,
}: {
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <Card className="border-gray-200 h-full">
      <CardContent className="p-5">
        <div className="w-10 h-10 rounded-lg grid place-items-center bg-gray-50 mb-3">
          {icon}
        </div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-gray-600 mt-1">{text}</p>
      </CardContent>
    </Card>
  );
}

export default function AboutPage() {
  return (
    <main className="bg-white min-h-screen">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#FFF3E9] via-white to-[#FFE4D6]" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div>
              <p className="text-xs tracking-widest text-[#795548] font-semibold">
                ABOUT MILKO
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-[#1F2937]">
                Fresh flavors, delivered with care.
              </h1>
              <p className="mt-3 text-gray-600 max-w-2xl">
                Milko brings you the finest selection of beverages, treats, and street food favorites. From creamy milk-based drinks to crispy waffles and authentic street cart specialties—all made fresh and delivered fast.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <Link href="/more">
                  <Button className="w-full sm:w-auto">View Menu</Button>
                </Link>
                <Link href="https://admin.milkomart.com/auth/register" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="w-full sm:w-auto">
                    Partner With Us
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-gray-200 bg-white">
              <Image
                src="/about1.jpg"
                alt="Fresh beverages and treats from Milko"
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 600px"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Stat
            icon={<Store className="w-5 h-5 text-[#795548]" />}
            label="Locations"
            value="25+"
          />
          <Stat
            icon={<Package className="w-5 h-5 text-[#795548]" />}
            label="Menu Items"
            value="150+"
          />
          <Stat
            icon={<Users className="w-5 h-5 text-[#795548]" />}
            label="Happy Customers"
            value="50K+"
          />
          <Stat
            icon={<ShoppingBag className="w-5 h-5 text-[#795548]" />}
            label="Orders Served"
            value="500K+"
          />
        </div>
      </section>

      {/* STORY */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          <div className="order-2 lg:order-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
              Our Story
            </h2>
            <p className="mt-3 text-gray-600">
              Milko started with a simple passion:{" "}
              <span className="font-semibold text-[#1F2937]">
                &ldquo;Great food should be accessible to everyone.&rdquo;
              </span>{" "}
              From our first street cart to today&rsquo;s network of locations, we&rsquo;ve been committed to serving fresh, quality beverages and treats that bring people together.
            </p>
            <p className="mt-3 text-gray-600">
              Today, Milko offers everything from creamy milk-based beverages and refreshing cold drinks to crispy waffles and authentic street food favorites. We source quality ingredients, craft each item with care, and deliver the taste of home to your doorstep.
            </p>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-gray-200 bg-white">
              <Image
                src="/about2.jpg"
                alt="Milko kitchen and preparation"
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 600px"
              />
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
          Our Values
        </h2>
        <p className="text-gray-600 mt-2">
          Four principles guide every recipe and every service.
        </p>
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <ValueCard
            icon={<Shield className="w-5 h-5 text-[#795548]" />}
            title="Quality & Safety"
            text="Fresh ingredients, hygienic preparation, and food safety standards."
          />
          <ValueCard
            icon={<Leaf className="w-5 h-5 text-[#795548]" />}
            title="Freshness"
            text="Made-to-order items with the finest ingredients."
          />
          <ValueCard
            icon={<Rocket className="w-5 h-5 text-[#795548]" />}
            title="Fast Service"
            text="Quick preparation and reliable delivery to your door."
          />
          <ValueCard
            icon={<Smile className="w-5 h-5 text-[#795548]" />}
            title="Authentic Taste"
            text="Traditional recipes with a modern twist—flavors that satisfy."
          />
        </div>
      </section>

      {/* TIMELINE */}
      {/* <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
          Milestones
        </h2>
        <ul className="mt-4 space-y-4">
          <li className="flex gap-3">
            <div className="w-2 h-2 mt-2 rounded-full bg-[#795548]" />
            <p className="text-gray-700">
              <b>2020:</b> Started with a single street cart serving fresh beverages and snacks.
            </p>
          </li>
          <li className="flex gap-3">
            <div className="w-2 h-2 mt-2 rounded-full bg-[#795548]" />
            <p className="text-gray-700">
              <b>2022:</b> Expanded to multiple locations and launched delivery service.
            </p>
          </li>
          <li className="flex gap-3">
            <div className="w-2 h-2 mt-2 rounded-full bg-[#795548]" />
            <p className="text-gray-700">
              <b>2024:</b> Online ordering platform and expanded menu with specialty items.
            </p>
          </li>
        </ul>
      </section> */}

      {/* TEAM (static/dummy) */}
      {/* <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
          Team
        </h2>
        <p className="text-gray-600 mt-2">
          A passionate team of chefs, baristas, and food enthusiasts dedicated to bringing you the best flavors from our kitchen to your table.
        </p>

        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {[
            { name: "Chef Rahman", role: "Head Chef" },
            { name: "Barista Hossain", role: "Beverage Master" },
            { name: "Manager Islam", role: "Operations" },
            { name: "Quality Ahmed", role: "Quality Control" },
          ].map((m) => (
            <Card key={m.name} className="border-gray-200">
              <CardContent className="p-4">
                <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                  <Image
                    src="/mens.png"
                    alt={m.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 250px"
                    className="object-contain"
                  />
                </div>
                <div className="mt-3">
                  <div className="font-semibold">{m.name}</div>
                  <div className="text-sm text-gray-500">{m.role}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section> */}

      {/* FAQ */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
          FAQs
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {[
            {
              q: "How fresh are your items?",
              a: "All beverages and food items are prepared fresh daily using quality ingredients. We maintain strict freshness standards.",
            },
            {
              q: "Do you offer delivery?",
              a: "Yes! We deliver hot and cold items within 30-45 minutes to your location. Minimum order applies.",
            },
            {
              q: "Can I customize my order?",
              a: "Absolutely! Most beverages can be customized for sweetness, ice level, and add-ons. Just let us know your preferences.",
            },
            {
              q: "Do you cater to dietary restrictions?",
              a: "Yes! We offer dairy-free, sugar-free, and vegan options. Check our menu for dietary labels.",
            },
          ].map((item) => (
            <details
              key={item.q}
              className="rounded-xl border border-gray-200 bg-white p-4 open:shadow-sm"
            >
              <summary className="cursor-pointer font-semibold text-gray-800">
                {item.q}
              </summary>
              <p className="text-sm text-gray-600 mt-2">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <Card className="border-gray-200 overflow-hidden">
          <CardContent className="p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1">
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#1F2937]">
                Ready to explore more?
              </h3>
              <p className="text-gray-600 mt-1">
                Fresh beverages, delicious treats, and today&rsquo;s special combos—taste
                the difference quality makes.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/deals">
                <Button>View Deals</Button>
              </Link>
              <Link href="/product-listing">
                <Button variant="outline">Order Now</Button>
              </Link>
              <Link href="https://admin.milkomart.com/auth/register" target="_blank" rel="noopener noreferrer">
                <Button variant="outline">Partner With Us</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}