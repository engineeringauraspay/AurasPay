import ImageFallback from '@/helpers/ImageFallback';
import { markdownify } from '@/lib/utils/textConverter';
import { TTeam } from '@/types';

type Props = {
  member: TTeam['frontmatter']['members'][number];
}

const TeamCard = ({ member }: Props) => {
  return (
    <div className="relative w-full rounded-3xl overflow-hidden team-card group">
      {/* Image with grayscale effect */}
      <ImageFallback
        src={member.photo}
        alt="Predictive Analytics"
        className="w-full h-full object-cover xl:grayscale xl:group-hover:grayscale-0 transition-all duration-500 -z-10"
        width={350}
        height={450}
      />
      <div
        className="absolute inset-0 z-10 rounded-3xl pointer-events-none transition-all duration-500 border-4 xl:border-transparent xl:group-hover:border-white"
      >
      </div>

      <div
        className="absolute inset-x-0 bottom-0 z-20 p-6 h-[154px] bg-linear-to-t from-[rgb(41,48,57)]/90 to-transparent"
      >
      </div>

      <div className="absolute inset-x-0 bottom-0 z-30 p-6 text-left">
        <h5 dangerouslySetInnerHTML={markdownify(member.name)} />
        <p dangerouslySetInnerHTML={markdownify(member.role)} />
      </div>
    </div>
  )
}

export default TeamCard
