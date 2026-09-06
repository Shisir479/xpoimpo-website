"use client";

import Footer from "@/components/footer/footer";
import Navbar from "@/components/modules/Navbar/Navbar";
import MobileBottomNav from "@/components/home/MobileBottomNav";

const UserLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#fcfdfd]">
      <Navbar />
      
      <main className="flex-1 w-full">
        {children}
      </main>
      
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default UserLayout;
