
import { getListPage } from "@/lib/contentParser";
import Banner from "@/partials/Banner";
import BrandPartners from "@/partials/BrandPartners";
import CallToAction from "@/partials/CallToAction";
import Faq from "@/partials/Faq";
import KeyPointsSection from "@/partials/KeyPointsSection";
import SeoMeta from "@/partials/SeoMeta";
import ServicesSection from "@/partials/ServicesSection";
import Solutions from "@/partials/Solutions";
import StepSection from "@/partials/StepSection";

const Home = () => {
  const homepage = getListPage("homepage/-index.md");

  return (
    <>
      <SeoMeta />
      <Banner />
      <BrandPartners paddingTop="pt-[50px]" paddingBottom="pb-[100px]" />
      <Solutions />
      <KeyPointsSection keyPoints={homepage.frontmatter.key_points_section} />
      <ServicesSection />
      <StepSection />
      <Faq />
      <CallToAction />
    </>
  );
};

export default Home;
