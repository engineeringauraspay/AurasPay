type Props = { bgColor: string, textColor: string, align?: string, rotate: string, isLarge?: boolean, text: string }


const SkewBadge = ({ bgColor, textColor, align = "text-left", rotate, isLarge, text }: Props) => {
  return (
    <div data-aos="fade-up-sm" data-aos-duration="1000">
      <p
        className={`relative w-fit -skew-x-12 mb-4 ${bgColor} ${textColor} ${align} ${rotate} ${isLarge ? "px-8 py-2 text-xl" : "px-6"}`}
      >
        <span className="font-semibold skew-x-12"> {text} </span>
        <span
          className={`absolute top-1/2 -translate-y-1/2 bg-white rotate-140 ${isLarge ? "-right-2.5 w-5 h-[22px] [clip-path:polygon(100%_0,0_100%,100%_100%)]" : "right-[-5px] w-2.5 h-3 [clip-path:polygon(100%_0,0_100%,100%_100%)]"}`}
        ></span>
      </p>
    </div>
  )
}

export default SkewBadge
