import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Aurora from "@/components/ui/Aurora";
import DarkVeil from "@/components/ui/DarkVeil";
import Iridescence from "@/components/ui/Iridescence";
import { useBackgroundStore } from "@/stores/useBackgroundStore";

export default function MainLayout() {
  const background = useBackgroundStore((state) => state.background);

  return (
    <div className="relative flex h-screen overflow-hidden">
      {/* Dynamic Background - Fixed Layer */}
      <div className="fixed inset-0 z-0 opacity-40">
        {background === 'aurora' && (
          <Aurora
            colorStops={["#3B82F6", "#8B5CF6", "#EC4899"]}
            blend={1}
            amplitude={1.2}
            speed={0.3}
          />
        )}
        {background === 'darkveil' && (
          <DarkVeil
            speed={0.5}
            hueShift={0}
            noiseIntensity={0}
            scanlineIntensity={0}
            scanlineFrequency={0}
            warpAmount={0}
          />
        )}
        {background === 'iridescence' && (
          <Iridescence
            color={[1, 1, 1]}
            mouseReact={false}
            amplitude={0.1}
            speed={1.0}
          />
        )}
      </div>

      {/* Main Content - Above Background */}
      <div className="relative z-10 flex h-screen w-full overflow-hidden">
        <Sidebar />

        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar />

          <main className="flex-1 overflow-y-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}