"use client";

import { Marker } from "react-simple-maps";
import { type TransferUser } from "../config/worldMap.config";

interface TransferMarkersProps {
  transfers: TransferUser[];
  isMapLoading: boolean;
  onSelectTransfer: (transfer: TransferUser) => void;
}

const CURRENCY_COLORS: Record<string, string> = {
  USDT: "#26A17B",
  USDC: "#2775CA",
  ETH:  "#627EEA",
  BNB:  "#F3BA2F",
  SOL:  "#9945FF",
  TRX:  "#FF0013",
};

export function TransferMarkers({ transfers, isMapLoading, onSelectTransfer }: TransferMarkersProps) {
  if (isMapLoading) return null;

  return (
    <>
      {transfers.map((transfer) => {
        const color = CURRENCY_COLORS[transfer.currency] ?? "#a855f7";
        return (
          <Marker
            key={transfer.id}
            coordinates={transfer.coordinates}
            onClick={() => onSelectTransfer(transfer)}
          >
            <g className="cursor-pointer">
              {/* Pulsing outer ring */}
              <circle r={10} fill={color} fillOpacity={0.15} className="animate-ping" />
              {/* Static halo */}
              <circle r={8} fill={color} fillOpacity={0.25} />
              {/* Core dot */}
              <circle r={5} fill={color} fillOpacity={0.9} />
              {/* Currency label */}
              <text
                y={-12}
                textAnchor="middle"
                style={{ fontSize: 8, fill: color, fontWeight: 700, pointerEvents: "none" }}
              >
                {transfer.currency}
              </text>
            </g>
          </Marker>
        );
      })}
    </>
  );
}
