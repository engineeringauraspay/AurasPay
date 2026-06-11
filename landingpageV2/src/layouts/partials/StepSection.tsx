import SkewBadge from '@/components/SkewBadge';
import Steps from '@/components/Steps';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import { TSteps } from '@/types';
import React from 'react'

const StepSection = () => {
  const sectionData = getListPage("sections/steps.md") as TSteps;
  if (!sectionData.frontmatter.enable) {
    return null;
  }

  const { badge, title, content, steps } = sectionData.frontmatter;
  return (
    <section className="section">
      <div className="container">
        <div className="row justify-center">
          <div className="col-10 lg:col-8">
            <SkewBadge
              text={badge}
              bgColor="bg-secondary"
              textColor="text-text-light"
              rotate="rotate-6"
              align="mx-auto"
            />

            <h2
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              className="h1 text-balance text-center"
              dangerouslySetInnerHTML={markdownify(title)}
            />

            <p
              className="text-balance text-center mt-4 mb-15"
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              dangerouslySetInnerHTML={markdownify(content)}
            />
          </div>
        </div>
        <Steps steps={steps} />
      </div>
    </section>
  )
}

export default StepSection
