/**
 * Card type definition
 * Shared across all card-related components
 */
export interface Card {
    id: string;
    cardNumber: string;
    cardHolder: string;
    expiryDate: string;
    cardType: string;
    gradient: string;
    balance: number;
    isActive: boolean;
    isLocked: boolean;
}
