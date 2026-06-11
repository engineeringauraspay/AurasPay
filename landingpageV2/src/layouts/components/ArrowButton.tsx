import DynamicIcon from '@/helpers/DynamicIcon'

const ArrowButton = ({ link }: { link: string }) => {
  return (
    <div
      className="relative p-4 min-w-16 min-h-16 bg-white rounded-full overflow-hidden transition rotate-45 text-text-dark"
      aria-label="Go to details"
      data-aos="fade-up-sm"
      data-aos-duration="1500"
    >
      <a
        href={link}
        target={`${link.startsWith("http") ? "_blank" : "_self"}`}
        rel="noopener noreferrer"
        className="after:absolute after:inset-0"
      >
        {/* Outgoing Icon */}
        <DynamicIcon
          icon="FaArrowRight"
          className="fa fa-arrow-right -rotate-90 absolute top-1/2 left-1/2 font-thin text-2xl -translate-x-1/2 -translate-y-1/2 transition-all duration-900 group-hover:-translate-y-16 group-hover:opacity-0"
          aria-hidden="true"
        />

        {/* Incoming Icon */}
        <DynamicIcon
          icon="FaArrowRight"
          className="fa fa-arrow-right -rotate-90 absolute top-5 left-1/2 font-normal text-2xl -translate-x-1/2 translate-y-16 opacity-0 transition-all duration-900 group-hover:translate-y-0 group-hover:opacity-100"
          aria-hidden="true"
        />
      </a>
    </div>
  )
}

export default ArrowButton
