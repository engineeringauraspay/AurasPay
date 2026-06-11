import React from "react";
import Link from "next/link";
import NextImage from "../components/images/NextImage";
import LogoImage from "@/assets/images/paylogo.png";

export default function Logo() {
  return (
    <Link href={"/"}>
      <div className="flex items-center">
        <NextImage
          src={LogoImage}
          alt="AURAS Pay"
          height={80}
          className="inline-block h-auto w-[56px] sm:w-[72px] lg:w-[96px]"
        />
      </div>
    </Link>
  );
}
