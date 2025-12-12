import PageHeader from "@/components/layout/PageHeader";
import HealthcareCollapseChart from "./components/HealthcareCollapseChart";
import DoublingTimeChart from "./components/DoublingTimeChart";
import MortalityBurdenChart from "./components/MortalityBurdenChart";
import WavePeriodicityChart from "./components/WavePeriodicityChart";
import ResilienceQuadrantChart from "./components/ResilienceQuadrantChart";
import InfectionPenetrationChart from "./components/InfectionPenetrationChart";
import NormalizedWavesChart from "./components/NormalizedWavesChart";
import CfrPopulationBubbleChart from "./components/CfrPopulationBubbleChart";

export default function AdvancedInsightsPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="Advanced Pandemic Insights"
                description="Comprehensive analysis of healthcare capacity, mortality, and pandemic resilience."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <HealthcareCollapseChart />
                <DoublingTimeChart />
            </div>

            <div className="grid grid-cols-1 gap-6">
                <WavePeriodicityChart />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ResilienceQuadrantChart />
                <NormalizedWavesChart />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <MortalityBurdenChart />
                <InfectionPenetrationChart />
            </div>

            <div className="grid grid-cols-1 gap-6">
                <CfrPopulationBubbleChart />
            </div>
        </div>
    );
}
