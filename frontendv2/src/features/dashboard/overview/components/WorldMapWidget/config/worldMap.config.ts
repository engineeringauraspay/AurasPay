export const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export interface TransferUser {
    id: string;
    name: string;
    avatar: string;
    coordinates: [number, number];
    amount: number;
    type: "sent" | "received";
    currency: string;
    time: string;
    country: string;
}

// Crypto payment hubs — representative of global merchant activity
export const transfersData: TransferUser[] = [
    {
        id: "1",
        name: "US Merchants",
        avatar: "",
        coordinates: [-95.7129, 37.0902],
        amount: 182400,
        type: "received",
        currency: "USDT",
        time: "Active region",
        country: "United States",
    },
    {
        id: "2",
        name: "EU Merchants",
        avatar: "",
        coordinates: [10.4515, 51.1657],
        amount: 97600,
        type: "received",
        currency: "ETH",
        time: "Active region",
        country: "Europe",
    },
    {
        id: "3",
        name: "UAE Hub",
        avatar: "",
        coordinates: [53.8478, 23.4241],
        amount: 134200,
        type: "received",
        currency: "USDT",
        time: "Active region",
        country: "UAE",
    },
    {
        id: "4",
        name: "Southeast Asia",
        avatar: "",
        coordinates: [101.9758, 4.2105],
        amount: 68900,
        type: "received",
        currency: "BNB",
        time: "Active region",
        country: "Southeast Asia",
    },
    {
        id: "5",
        name: "East Asia",
        avatar: "",
        coordinates: [104.1954, 35.8617],
        amount: 215000,
        type: "received",
        currency: "USDC",
        time: "Active region",
        country: "East Asia",
    },
    {
        id: "6",
        name: "UK Merchants",
        avatar: "",
        coordinates: [-3.4360, 55.3781],
        amount: 54300,
        type: "received",
        currency: "ETH",
        time: "Active region",
        country: "United Kingdom",
    },
    {
        id: "7",
        name: "LATAM Region",
        avatar: "",
        coordinates: [-51.9253, -14.2350],
        amount: 42100,
        type: "received",
        currency: "SOL",
        time: "Active region",
        country: "Latin America",
    },
    {
        id: "8",
        name: "Africa & MENA",
        avatar: "",
        coordinates: [17.5707, 3.3792],
        amount: 31800,
        type: "received",
        currency: "TRX",
        time: "Active region",
        country: "Africa & MENA",
    },
];

export const mapConfig = {
    projection: {
        scale: 147,
        center: [0, 20] as [number, number],
    },
    dimensions: {
        width: 800,
        height: 400,
    },
    zoom: {
        min: 1,
        max: 8,
        initial: 3,
        translateExtent: [
            [-200, -200],
            [1000, 600],
        ] as [[number, number], [number, number]],
    },
};
