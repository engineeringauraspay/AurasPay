// Credit card styling and configuration

export interface CardGradient {
    id: string;
    gradient: string;
    isGlass?: boolean;
}

// Box shadow styles for credit card hover states
export const cardShadows = {
    default:
        "0 20px 35px -10px rgba(0,0,0,0.4), 0 8px 15px -5px rgba(0,0,0,0.2)",
    hovered:
        "0 25px 50px -12px rgba(0,0,0,0.5), 0 10px 20px -5px rgba(0,0,0,0.3)",
};

// Card dimensions
export const cardDimensions = {
    width: 280,
    height: 180,
    borderRadius: 16,
};
