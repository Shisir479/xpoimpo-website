import Footer from "@/components/footer/footer";
import Navbar from "@/components/modules/Navbar/Navbar";
import TrustFeaturesBar from "@/components/shared/TrustFeaturesBar";
import { HomeService } from "@/services/home.service";

const UserLayout = async ({ children }: { children: React.ReactNode }) => {
  const settings = await HomeService.getSettings();

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfdfd]">
      <Navbar ssrSettings={settings} />

      <main className="flex-1 w-full">
        {children}
      </main>

      <TrustFeaturesBar />
      <Footer />
    </div>
  );
};

export default UserLayout;

