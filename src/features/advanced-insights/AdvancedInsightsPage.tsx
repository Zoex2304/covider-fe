import { useState } from 'react';
import PageHeader from "@/components/layout/PageHeader";
import HealthcareCollapseFeature from "./components/HealthcareCollapseFeature";
import DoublingTimeFeature from "./components/DoublingTimeFeature";
import WavePeriodicityFeature from "./components/WavePeriodicityFeature";
import ResilienceQuadrantFeature from "./components/ResilienceQuadrantFeature";
import NormalizedWavesFeature from "./components/NormalizedWavesFeature";
import MortalityBurdenFeature from "./components/MortalityBurdenFeature";
import InfectionPenetrationFeature from "./components/InfectionPenetrationFeature";
import CfrPopulationBubbleFeature from "./components/CfrPopulationBubbleFeature";
import HealthcareSystemPerformanceFeature from "./components/HealthcareSystemPerformanceFeature";
import RecoverySpeedRankingFeature from "./components/RecoverySpeedRankingFeature";
import RecoveryVsHealthcareFeature from "./components/RecoveryVsHealthcareFeature";
import PopulationImpactAnalysisFeature from "./components/PopulationImpactAnalysisFeature";
import type { InsightFeatureProps, InsightFeatureState } from "./types/feature-states.types";

/**
 * AdvancedInsightsPage
 * 
 * Manages the layout and navigation between different insight features.
 * Features are presented in a carousel-like single-page view.
 */
export default function AdvancedInsightsPage() {
    const [activeStep, setActiveStep] = useState(0);

    // State lifting for persistence during navigation
    const [hcCountry, setHcCountry] = useState('Indonesia');
    const [dtCountries, setDtCountries] = useState('Indonesia,Malaysia,Singapore,Thailand,Vietnam');
    const [wpCountry, setWpCountry] = useState('Indonesia');
    const [nwCountries, setNwCountries] = useState('USA,India,Brazil,France,Russia');
    const [mbTopN, setMbTopN] = useState(25);
    const [ipTopN, setIpTopN] = useState(30);
    const [hspTopN, setHspTopN] = useState(10);
    const [rsTopN, setRsTopN] = useState(10);
    const [rvhTopN, setRvhTopN] = useState(20);

    const steps: {
        id: string;
        Component: React.ComponentType<InsightFeatureProps>;
        state: InsightFeatureState;
    }[] = [
            {
                id: 'healthcare-collapse',
                Component: HealthcareCollapseFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { country: hcCountry, setCountry: setHcCountry }
            },
            {
                id: 'doubling-time',
                Component: DoublingTimeFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { countries: dtCountries, setCountries: setDtCountries }
            },
            {
                id: 'wave-periodicity',
                Component: WavePeriodicityFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { country: wpCountry, setCountry: setWpCountry }
            },
            {
                id: 'resilience-quadrant',
                Component: ResilienceQuadrantFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: {}
            },
            {
                id: 'normalized-waves',
                Component: NormalizedWavesFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { countries: nwCountries, setCountries: setNwCountries }
            },
            {
                id: 'mortality-burden',
                Component: MortalityBurdenFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { topN: mbTopN, setTopN: setMbTopN }
            },
            {
                id: 'infection-penetration',
                Component: InfectionPenetrationFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { topN: ipTopN, setTopN: setIpTopN }
            },
            {
                id: 'healthcare-performance',
                Component: HealthcareSystemPerformanceFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { topN: hspTopN, setTopN: setHspTopN }
            },
            {
                id: 'recovery-speed',
                Component: RecoverySpeedRankingFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { topN: rsTopN, setTopN: setRsTopN }
            },
            {
                id: 'recovery-vs-healthcare',
                Component: RecoveryVsHealthcareFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: { topN: rvhTopN, setTopN: setRvhTopN }
            },
            {
                id: 'cfr-bubble',
                Component: CfrPopulationBubbleFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: {}
            },
            {
                id: 'population-impact',
                Component: PopulationImpactAnalysisFeature as unknown as React.ComponentType<InsightFeatureProps>,
                state: {}
            },
        ];

    const handleNext = () => {
        if (activeStep < steps.length - 1) setActiveStep(s => s + 1);
    };

    const handlePrev = () => {
        if (activeStep > 0) setActiveStep(s => s - 1);
    };

    return (
        <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
            <PageHeader
                title="Advanced Pandemic Insights"
                description="Navigate through advanced analytical models and visualizations."
            />

            <div className="flex-1 w-full relative">
                {steps.map((Step, index) => (
                    <Step.Component
                        key={Step.id}
                        isVisible={activeStep === index}
                        onNext={handleNext}
                        onPrev={handlePrev}
                        state={Step.state}
                    />
                ))}
            </div>
        </div>
    );
}
