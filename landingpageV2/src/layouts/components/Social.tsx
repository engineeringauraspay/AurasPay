import DynamicIcon from "@/helpers/DynamicIcon";
import { TAuthors } from "@/types";

type Props = {
  source: TAuthors["frontmatter"]["social"];
  className?: string;
}

const Social = ({
  source,
  className,
}: Props) => {
  return (
    <ul className={className}>
      {source.map((social) => (
        <li key={social.name}>
          <a
            aria-label={social.name}
            href={social.link}
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            <span className="sr-only">{social.name}</span>
            <DynamicIcon className="inline-block" icon={social.icon} />
          </a>
        </li>
      ))}
    </ul>
  );
};

export default Social;
