"use client";

import Footer from "@/components/footer/footer";
import Navbar from "@/components/modules/Navbar/Navbar";
import TrustFeaturesBar from "@/components/shared/TrustFeaturesBar";

const UserLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#fcfdfd]">
      <Navbar />
      
      <main className="flex-1 w-full">
        {children}
      </main>
      
      <TrustFeaturesBar />
      <Footer />
    </div>
  );
};

export default UserLayout;

