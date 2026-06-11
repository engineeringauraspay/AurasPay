"use client";

import React, { useEffect, useState } from "react";

interface VideoModalProps {
  videoId: string;
  buttonText?: string;
  buttonClass?: string;
  modalId?: string;
  showIcon?: boolean;
  iconSize?: string;
}

const VideoModal: React.FC<VideoModalProps> = ({
  videoId,
  buttonText = "Watch our video",
  buttonClass = "font-semibold text-text-light outline-none",
  modalId = "videoModal",
  showIcon = true,
  iconSize = "h-5 w-5",
}) => {
  const openBtnId = `${modalId}OpenBtn`;
  const closeBtnId = `${modalId}CloseBtn`;

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const closeModal = () => {
    setIsModalOpen(false);
    document.body.style.overflow = "";
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const openModal = () => {
    setIsModalOpen(true);
    document.body.style.overflow = "hidden";
  };

  return (
    <>
      {/* Video Modal Trigger Button */}
      <button
        id={openBtnId}
        className={buttonClass}
        data-aos="fade-up-sm"
        data-aos-duration="1200"
        onClick={openModal}
      >
        {showIcon && (
          <svg
            className={`inline-block ${iconSize}`}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <polygon points="10 8 16 12 10 16 10 8" />
          </svg>
        )}
        <span className={showIcon ? "ml-2 text-[18px]" : "text-[18px]"}>
          {buttonText}
        </span>
      </button>

      {/* Video Modal */}
      {isModalOpen && (
        <div
          id={modalId}
          className="fixed inset-0 bg-text-dark/80 z-99999 items-center justify-center flex"
        >
          <div className="relative w-full max-w-[893px] mx-20 md:mx-0 h-[322px] md:h-auto aspect-video shadow-xl overflow-hidden">
            {/* Close Button */}
            <button
              id={closeBtnId}
              className="absolute -top-3 left-1/2 transform -translate-x-1/2 text-5xl font-normal text-text-light cursor-pointer z-10"
              onClick={closeModal}
            >
              &times;
            </button>

            {/* YouTube iframe */}
            <iframe
              className="absolute top-10 left-0 w-full h-full z-9999"
              src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&autohide=1&controls=1`}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </>
  );
};

export default VideoModal;
