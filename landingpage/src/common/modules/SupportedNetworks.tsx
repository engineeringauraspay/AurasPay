import React from "react";

export default function SupportedNetworks() {
  const networks = [
    {
      name: "Bitcoin",
      icon: (
        <svg className="w-16 h-16 sm:w-20 sm:h-20" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <g fill="none" fillRule="evenodd">
            <circle cx="16" cy="16" r="16" fill="#F7931A"/>
            <path fill="#FFF" fillRule="nonzero" d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z"/>
          </g>
        </svg>
      )
    },
    {
      name: "Ethereum",
      icon: (
        <svg className="w-16 h-16 sm:w-20 sm:h-20" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <g fill="none" fillRule="evenodd">
            <circle cx="16" cy="16" r="16" fill="#627EEA"/>
            <g fill="#FFF" fillRule="nonzero">
              <path fillOpacity=".602" d="M16.498 4v8.87l7.497 3.35z"/>
              <path d="M16.498 4L9 16.22l7.498-3.35z"/>
              <path fillOpacity=".602" d="M16.498 21.968v6.027L24 17.616z"/>
              <path d="M16.498 27.995v-6.028L9 17.616z"/>
              <path fillOpacity=".2" d="M16.498 20.573l7.497-4.353-7.497-3.348z"/>
              <path fillOpacity=".602" d="M9 16.22l7.498 4.353v-7.701z"/>
            </g>
          </g>
        </svg>
      )
    },
    {
      name: "Solana",
      icon: (
        <svg className="w-16 h-16 sm:w-20 sm:h-20" viewBox="0 0 397.7 311.7" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="solana-gradient" x1="360.88" y1="351.46" x2="-141.46" y2="-269.99" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#00ffa3"/>
              <stop offset="1" stopColor="#dc1fff"/>
            </linearGradient>
          </defs>
          <path d="M64.6 237.9c2.4-2.4 5.7-3.8 9.2-3.8h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1l62.7-62.7z" fill="url(#solana-gradient)"/>
          <path d="M64.6 3.8C67.1 1.4 70.4 0 73.8 0h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1L64.6 3.8z" fill="url(#solana-gradient)"/>
          <path d="M333.1 120.1c-2.4-2.4-5.7-3.8-9.2-3.8H6.5c-5.8 0-8.7 7-4.6 11.1l62.7 62.7c2.4 2.4 5.7 3.8 9.2 3.8h317.4c5.8 0 8.7-7 4.6-11.1l-62.7-62.7z" fill="url(#solana-gradient)"/>
        </svg>
      )
    },
    {
      name: "TRON",
      icon: (
        <svg className="w-16 h-16 sm:w-20 sm:h-20" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <path fill="#ff060a" d="M61.55,19.28c-3-2.77-7.15-7-10.53-10l-.2-.14a3.82,3.82,0,0,0-1.11-.62l0,0C41.56,7,3.63-.09,2.89,0a1.4,1.4,0,0,0-.58.22L2.12.37a2.23,2.23,0,0,0-.52.84l-.05.13v.71l0,.11C5.82,14.05,22.68,53,26,62.14c.2.62.58,1.8,1.29,1.86h.16c.38,0,2-2.14,2-2.14S58.41,26.74,61.34,23a9.46,9.46,0,0,0,1-1.48A2.41,2.41,0,0,0,61.55,19.28ZM36.88,23.37,49.24,13.12l7.25,6.68Zm-4.8-.67L10.8,5.26l34.43,6.35ZM34,27.27l21.78-3.51-24.9,30ZM7.91,7,30.3,26,27.06,53.78Z"/>
        </svg>
      )
    },
    {
      name: "BNB",
      icon: (
        <svg className="w-16 h-16 sm:w-20 sm:h-20" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="16" fill="#F3BA2F"/>
          <path fill="#FFF" d="M12.116 14.404L16 10.52l3.886 3.886 2.26-2.26L16 6l-6.144 6.144 2.26 2.26zM6 16l2.26-2.26L10.52 16l-2.26 2.26L6 16zm6.116 1.596L16 21.48l3.886-3.886 2.26 2.259L16 26l-6.144-6.144-.003-.003 2.263-2.257zM21.48 16l2.26-2.26L26 16l-2.26 2.26L21.48 16zm-3.188-.002h.002L16 13.706l-1.71 1.71-.197.197-.403.403.003.003-.003.003L16 18.294l2.294-2.294.003-.003-.005-.003z"/>
        </svg>
      )
    }
  ];

  return (
    <div className="py-12 sm:py-16">
      <h3 className="text-center text-2xl sm:text-3xl font-bold mb-8 sm:mb-12 dark:text-white light:text-slate-900">
        Supported Networks
      </h3>
      <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-16">
        {networks.map((network, index) => (
          <div key={index} className="flex flex-col items-center space-y-3">
            <div className="transition-transform hover:scale-110">
              {network.icon}
            </div>
            <span className="text-sm sm:text-base font-medium dark:text-gray-300 light:text-slate-700">
              {network.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
