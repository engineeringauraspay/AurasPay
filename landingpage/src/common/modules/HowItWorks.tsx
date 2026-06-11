import React from "react";

export default function HowItWorks() {
  return (
    <div className="py-12 sm:py-16">
      <h2 className="text-center text-3xl sm:text-4xl font-bold mb-8 sm:mb-12 dark:text-white light:text-slate-900">
        How Does It Work?
      </h2>
      <div className="max-w-4xl mx-auto">
        <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
          <iframe
            className="absolute top-0 left-0 w-full h-full rounded-lg shadow-2xl"
            src="https://www.youtube.com/embed/KMvgEWzcrYs"
            title="How Does It Work"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
