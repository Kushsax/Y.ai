import type { TrustScore, CounterfactualResult, ActionRecommendation, TimelineResult, AttentionHead, CausalDAG } from '@yai/core';
interface ShapChartProps {
    shapValues: Record<string, number>;
    maxBars?: number;
    colorPositive?: string;
    colorNegative?: string;
}
export declare function ShapChart({ shapValues, maxBars, colorPositive, colorNegative }: ShapChartProps): import("react/jsx-runtime").JSX.Element;
interface TrustBadgeProps {
    trustScore: TrustScore;
    size?: 'sm' | 'md' | 'lg';
    onHover?: () => void;
}
export declare function TrustBadge({ trustScore, size, onHover }: TrustBadgeProps): import("react/jsx-runtime").JSX.Element;
interface PredictionCardProps {
    value: number;
    label?: string;
    confidence?: number;
    trustScore?: TrustScore;
    modelName?: string;
}
export declare function PredictionCard({ value, label, confidence, trustScore, modelName }: PredictionCardProps): import("react/jsx-runtime").JSX.Element;
interface CounterfactualPanelProps {
    result: CounterfactualResult;
}
export declare function CounterfactualPanel({ result }: CounterfactualPanelProps): import("react/jsx-runtime").JSX.Element;
interface RecommendationListProps {
    recommendations: ActionRecommendation[];
    onClickAction?: (rec: ActionRecommendation) => void;
}
export declare function RecommendationList({ recommendations, onClickAction }: RecommendationListProps): import("react/jsx-runtime").JSX.Element;
interface TimelineFactorsProps {
    timeline: TimelineResult;
}
export declare function TimelineFactors({ timeline }: TimelineFactorsProps): import("react/jsx-runtime").JSX.Element;
interface AttentionViewerProps {
    head: AttentionHead;
    inputTokens: string[];
    outputTokens: string[];
    color?: string;
}
export declare function AttentionViewer({ head, inputTokens, outputTokens, color }: AttentionViewerProps): import("react/jsx-runtime").JSX.Element;
interface CausalGraphProps {
    dag: CausalDAG;
    width?: number;
    height?: number;
}
export declare function CausalGraph({ dag, width, height }: CausalGraphProps): import("react/jsx-runtime").JSX.Element;
interface FeedbackWidgetProps {
    explanationId: string;
    onSubmit: (data: {
        explanationId: string;
        rating: number;
        correctionText?: string;
        actedOnRecommendation: boolean;
    }) => void;
}
export declare function FeedbackWidget({ explanationId, onSubmit }: FeedbackWidgetProps): import("react/jsx-runtime").JSX.Element;
export declare function useYAI(apiUrl?: string): {
    api: <T>(path: string, body?: unknown) => Promise<T>;
    loading: boolean;
};
export {};
//# sourceMappingURL=index.d.ts.map