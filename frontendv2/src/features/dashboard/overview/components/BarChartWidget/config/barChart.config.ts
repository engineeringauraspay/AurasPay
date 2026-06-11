/**
 * BarChartWidget Configuration
 * Contains performance data and chart settings
 */

export interface PerformanceItem {
    category: string;
    value: number;
    growth: number;
    color: string;
}

// Shown only when the user has no payment history yet
export const PERFORMANCE_DATA: PerformanceItem[] = [
    { category: "Solana",   value: 0, growth: 0, color: "#9945FF" },
    { category: "Ethereum", value: 0, growth: 0, color: "#627EEA" },
    { category: "BNB",      value: 0, growth: 0, color: "#F3BA2F" },
    { category: "TRON",     value: 0, growth: 0, color: "#FF0013" },
    { category: "USDT",     value: 0, growth: 0, color: "#26A17B" },
    { category: "USDC",     value: 0, growth: 0, color: "#2775CA" },
];

export const BAR_CHART_COLOR = "var(--color-card-accent)";

// Summary calculations
export function calculateTotalValue(data: PerformanceItem[]): number {
    return data.reduce((sum, item) => sum + item.value, 0);
}

export function calculateAvgGrowth(data: PerformanceItem[]): number {
    const weightedGrowth = data.reduce(
        (sum, item) => sum + (item.value * item.growth) / 100,
        0
    );
    const totalValue = calculateTotalValue(data);
    return (weightedGrowth / totalValue) * 100;
}

export function countPositive(data: PerformanceItem[]): number {
    return data.filter((item) => item.growth > 0).length;
}
