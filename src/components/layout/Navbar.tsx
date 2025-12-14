// ============================================================================
// FILE: src/components/layout/Navbar.tsx
// ============================================================================
import { Moon, Sun, Monitor, Users, Settings2, Sparkles, Wand2, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/app/providers/ThemeProvider";
import { useState, useEffect } from "react";
import { SimilarPopulationCountriesModal } from "@/features/advanced-insights/components/SimilarPopulationCountriesModal";
import { useBackgroundStore } from "@/stores/useBackgroundStore";

import { DigitalClock } from "@/components/ui/DigitalClock";

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const { background, setBackground } = useBackgroundStore();
  const [showPopulationModal, setShowPopulationModal] = useState(false);

  // Listen for global event to open modal (e.g. from notifications)
  useEffect(() => {
    const handleOpenModal = () => setShowPopulationModal(true);
    window.addEventListener('OPEN_POPULATION_MODAL', handleOpenModal);
    return () => window.removeEventListener('OPEN_POPULATION_MODAL', handleOpenModal);
  }, []);

  // Handle pending modal events after navigation
  useEffect(() => {
    const pendingEvent = sessionStorage.getItem('pendingModalEvent');
    if (pendingEvent) {
      try {
        const { eventType, detail } = JSON.parse(pendingEvent);
        sessionStorage.removeItem('pendingModalEvent');
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent(eventType, detail ? { detail } : undefined));
        }, 100);
      } catch (e) {
        console.error('Failed to parse pending modal event', e);
      }
    }
  }, []);

  return (
    <div className="bg-background/30 backdrop-blur-xl border-b border-border/40">
      <div className="h-16 flex items-center px-6 gap-4">
        <DigitalClock />
        <div className="ml-auto flex items-center space-x-4">
          {/* Page Specific Actions */}
          <Button variant="outline" size="sm" onClick={() => setShowPopulationModal(true)} className="mr-2">
            <Users className="mr-2 h-4 w-4" />
            Population Analysis
          </Button>

          {/* Background Settings */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Settings2 className="h-4 w-4" />
                <span className="sr-only">Background Settings</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setBackground('aurora')} className="cursor-pointer">
                <Sparkles className="mr-2 h-4 w-4" />
                Aurora
                {background === 'aurora' && <span className="ml-auto text-primary">✓</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setBackground('darkveil')} className="cursor-pointer">
                <Wand2 className="mr-2 h-4 w-4" />
                Dark Veil
                {background === 'darkveil' && <span className="ml-auto text-primary">✓</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setBackground('iridescence')} className="cursor-pointer">
                <Palette className="mr-2 h-4 w-4" />
                Iridescence
                {background === 'iridescence' && <span className="ml-auto text-primary">✓</span>}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                {/* Dynamic Active Icon */}
                {theme === "light" && (
                  <Sun className="h-4 w-4 transition-all" />
                )}
                {theme === "dark" && (
                  <Moon className="h-4 w-4 transition-all" />
                )}
                {theme === "system" && (
                  <Monitor className="h-4 w-4 transition-all" />
                )}

                <span className="sr-only">Toggle theme</span>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setTheme("light")}
                className={theme === "light" ? "bg-muted font-medium" : ""}
              >
                <Sun className="mr-2 h-4 w-4" />
                Light
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => setTheme("dark")}
                className={theme === "dark" ? "bg-muted font-medium" : ""}
              >
                <Moon className="mr-2 h-4 w-4" />
                Dark
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => setTheme("system")}
                className={theme === "system" ? "bg-muted font-medium" : ""}
              >
                <Monitor className="mr-2 h-4 w-4" />
                System
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <SimilarPopulationCountriesModal
        open={showPopulationModal}
        onOpenChange={setShowPopulationModal}
      />
    </div >
  );
}