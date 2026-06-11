import Head from "next/head";
import Hero from "@/common/modules/Hero";
import GradientBackgroundImage from "@/common/components/backgrounds/GradientBackgroundImage";
import HeroGradientBackground from "@/assets/images/Hero.Gradient.svg";
import LargeRedGradientBackground from "@/assets/images/LargeRedBackground.Gradient.svg";
import FeatureGrid from "@/common/modules/FeatureGrid";
import FeatureContent from "@/common/modules/FeatureContent";
import UserReviews from "@/common/modules/UserReviews";
import StatNumbers from "@/common/modules/StatNumbers";
import FAQ from "@/common/modules/FAQ";
import CallToActionBlock from "@/common/modules/CallToActionBlock";
import Section from "@/common/components/containers/Section";
import FoundersNote from "@/common/modules/FoundersNote";
import LogoClouds from "@/common/modules/LogoClouds";
import GradientBackground from "@/common/components/backgrounds/GradientBackground";
import DynamicPricingTable from "@/common/modules/DynamicPricingTable";
import { useHeroContent } from "@/content/Hero.Content";
import LogoCloudsContent from "@/content/LogoClouds.Content";
import { useFeatureGridContent } from "@/content/FeatureGrid.Content";
import { useFirstFeatureContent } from "@/content/FirstFeature.Content";
import { useSecondFeatureContent } from "@/content/SecondFeature.Content";
import { useThirdFeatureContent } from "@/content/ThirdFeature.Content";
import UserReviewsContent from "@/content/UserReviews.Content";
import StatNumbersContent from "@/content/StatNumbers.Content";
import { useFAQContent } from "@/content/FAQ.Content";
import { useCallToActionContent } from "@/content/CallToActionBlock.Content";
import FoundersNoteContent from "@/content/FoundersNote.Content";
import AppLayout from "@/common/layouts/AppLayout";
import SupportedNetworks from "@/common/modules/SupportedNetworks";
import HowItWorks from "@/common/modules/HowItWorks";
import { useLanguage } from "@/common/contexts/LanguageProvider";

export default function LandingPage() {
  const { t } = useLanguage();
  const HeroContent = useHeroContent();
  const FeatureGridContent = useFeatureGridContent();
  const FirstFeatureContent = useFirstFeatureContent();
  const SecondFeatureContent = useSecondFeatureContent();
  const ThirdFeatureContent = useThirdFeatureContent();
  const FAQContent = useFAQContent();
  const CallToActionBlockContent = useCallToActionContent();

  return (
    <>
      {/* Meta Tags */}
      <Head>
        <title>{t("landing_page.meta.title")}</title>
        <meta name="description" content={t("landing_page.meta.description")} />
        <meta name="keywords" content={t("landing_page.meta.keywords")} />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Hero Background Gradient Image */}
      <GradientBackgroundImage
        src={HeroGradientBackground}
        className="opacity-80"
      />

      <AppLayout>
        {/* Hero Section */}
        <Section>
          <Hero {...HeroContent} />
        </Section>

        {/* Supported Networks Section */}
        <Section>
          <SupportedNetworks />
        </Section>

        {/* How It Works Section */}
        <Section background="lighter" id="how-it-works">
          <HowItWorks />
        </Section>

        {/* Feature Grid Section */}
        <Section id="features">
          <FeatureGrid {...FeatureGridContent} />
          <GradientBackground position="bottom-left" />
          <GradientBackground position="bottom-right" />
        </Section>

        {/* First Detailted Feature with Description */}
        <Section>
          <FeatureContent {...FirstFeatureContent} />
        </Section>

        {/* Second Detailted Feature with Description */}
        <Section background="lighter">
          <FeatureContent {...SecondFeatureContent} />
        </Section>

        {/* Third Detailted Feature with Description */}
        <Section>
          <FeatureContent {...ThirdFeatureContent} />
        </Section>

        {/* Pricing Section */}
        <Section id="pricing">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 dark:text-white light:text-slate-900">
              {t("landing_page.pricing.title")}
            </h2>
            <p className="text-lg max-w-2xl mx-auto dark:text-gray-300 light:text-slate-700">
              {t("landing_page.pricing.description")}
            </p>
          </div>
          <DynamicPricingTable />
          <div className="text-center mt-8">
            <p className="text-sm dark:text-gray-400 light:text-slate-600">
              {t("landing_page.pricing.notice")}
            </p>
          </div>
        </Section>

        {/* FAQ Section */}
        <Section background="lighter" id="faq">
          <FAQ {...FAQContent} />
        </Section>

        {/* Founders Note Section */}
        <Section id="about">
          <GradientBackground position="top-left" />
          <GradientBackground position="top-right" />
          <GradientBackgroundImage
            src={LargeRedGradientBackground}
            position="bottom-0"
          />
          <FoundersNote {...FoundersNoteContent} />
        </Section>
      </AppLayout>
    </>
  );
}
