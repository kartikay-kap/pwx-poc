import netlify from "@astrojs/netlify";
import node from "@astrojs/node";
import tailwind from "@astrojs/tailwind";
import { default as storyblok } from "@storyblok/astro";
import { default as basicSsl } from "@vitejs/plugin-basic-ssl";
import metaTags from "astro-meta-tags";
import robotsTxt from "astro-robots-txt";
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

// Load environment variables
const env = loadEnv("", process.cwd(), "");

let devServerHttps = true;
let useNetlifyAdapter = false;

if (process.env.npm_config_netlify || env.USE_LOCAL_DATA === "true") {
  devServerHttps = false;
}

if (env.USE_NETLIFY_ADAPTER !== undefined && env.USE_NETLIFY_ADAPTER === "true") {
  useNetlifyAdapter = true;

  if (env.STORYBLOK_IS_PREVIEW === "yes") {
    useNetlifyAdapter = true;
  } else {
    useNetlifyAdapter = false;
  }
}

// https://astro.build/config
export default defineConfig({
  site: env.BASE_URL !== undefined ? env.BASE_URL : "",
  trailingSlash: "ignore",
  integrations: [
    tailwind({ applyBaseStyles: false }),
    storyblok({
      accessToken: env.STORYBLOK_TOKEN,
      bridge: env.STORYBLOK_IS_PREVIEW === "yes",
      enableFallbackComponent: true,
      apiOptions: {
        // region: env.STORYBLOK_REGION !== undefined && env.STORYBLOK_REGION !== "" ? env.STORYBLOK_REGION : "eu",
        region: "ap",
      },
      components: {
        HomePage: "storyblok/PageTemplate/HomePage",
        services: "storyblok/PageTemplate/Services",
        careers: "storyblok/PageTemplate/Careers",
        ContactUs: "storyblok/PageTemplate/ContactUs",
        franchising: "storyblok/PageTemplate/Franchising",
        franchise: "storyblok/PageTemplate/Franchise",
        AboutUs: "storyblok/PageTemplate/AboutUs",
        SearchPage: "storyblok/PageTemplate/SearchPage",
        "Thank-You": "storyblok/PageTemplate/ThankYou",

        Page: "storyblok/Page",

        // Modal
        serviceModalBlock: "storyblok/Modal/ServiceFormModal",
        contactModalBlock: "storyblok/Modal/ContactFormModal",
        franchiseEnquiryFormModal: "storyblok/Modal/FranchiseEnquiryFormModal",
        franchiseSalesEnquiryFormModal: "storyblok/Modal/FranchiseSalesEnquiryFormModal",
        commercialEnquiryFormModal: "storyblok/Modal/CommercialEnquiryFormModal",
        brochureDownloadFormModal: "storyblok/Modal/BrochureDownloadFormModal",
        applyForRoleFormModal: "storyblok/Modal/ApplyForRoleFormModal",
        promotionFormModal: "storyblok/Modal/PromotionFormModal",

        // Location template
        Location: "storyblok/PageTemplate/Location",
        GoogleMapBlock: "storyblok/Location/GoogleMapBlock",
        "Find a Poolwerx Near You": "storyblok/Location/FindAPoolwerxNearYou",
        LocationAccordion: "storyblok/Accordion/AccordionLocations",

        // Carrer components
        CurrentOpportunities: "storyblok/Career/CurrentOpportunities",

        // Products listing page i.e. PLP
        Shop: "storyblok/Products/Products",
        TopCategoryListing: "storyblok/Products/Components/TopCategoryListing",
        ProductListing: "storyblok/Products/Components/ProductListing",
        bottomContent: "storyblok/Products/Components/BottomContent",
        // Products detail page i.e. PDP
        Products: "storyblok/Products/ProductDetails",

        // Category landing page
        CategoryDetails: "storyblok/Products/Category/CategoryTemplate",

        // brands landing page
        BrandsDetails: "storyblok/Products/Brands/BrandsTemplate",

        PopularProducts: "storyblok/Products/Components/PopularProducts",
        TierFiveHero: "storyblok/Hero/HeroTier5",
        TwoColumnsLayout: "storyblok/Layouts/TwoColumnlayout",
        DiyVideos: "storyblok/DiyVideos/VideoCarousel",
        LogoShowcase: "storyblok/LogoBlock/LogoShowcase",

        // News and events landing page components
        NewsPage: "storyblok/News/Home",
        NewsFilter: "storyblok/News/NewsFilterBlock",
        FeaturedNewsBlock: "storyblok/News/NewsFeaturedBlock",
        FeaturedNewsCarouselBlock: "storyblok/News/NewsFeatureCarouselBlock",
        EventListing: "storyblok/News/EventsListingBlock",
        DynamicNewsBlock: "storyblok/News/DynamicNewsBlock",
        // PoolwerxFeature: "storyblok/News/NewsPoolwerxFeatureBlock",

        // News details component
        NewsAndEvents: "storyblok/NewsDetails/Home",
        DiyContent: "storyblok/NewsDetails/Home", // DIY content single page is similar to news single page
        ImageOnly: "storyblok/NewsDetails/ImageOnly",
        ImageGallerySection: "storyblok/ImageBlock/ImageGallerySection",
        ContentOnly: "storyblok/NewsDetails/ContentOnly",
        NewsQuote: "storyblok/NewsDetails/NewsQuote",
        NewsCtaBlock: "storyblok/NewsDetails/NewsCtaBlock", // need to remove
        NewsTwoColumnContentOnly: "storyblok/NewsDetails/NewsTwoColumnContentOnly",
        NewsTwoColumnImage: "storyblok/NewsDetails/NewsTwoColumnImage",
        TwoColumnImageLeft: "storyblok/NewsDetails/TwoColumnImageLeft",
        TwoColumnImageRight: "storyblok/NewsDetails/TwoColumnImageRight",
        VideoOnly: "storyblok/NewsDetails/VideoOnly",
        RecommendedNews: "storyblok/NewsDetails/RecommendedNews",
        NewsFaqBlock: "storyblok/NewsDetails/NewsFaqBlock",

        // Expret types and advice
        ExpertTipsAdvice: "storyblok/Page",
        FeaturedDiyBlock: "storyblok/ExpertTipsAndAdvice/FeaturedDiyBlock",
        DiyAdviceFilterBlock: "storyblok/ExpertTipsAndAdvice/DiyAdviceFilterBlock",
        ExpertAdviceFilterBlock: "storyblok/ExpertTipsAndAdvice/ExpertAdviceFilterBlock",
        FeaturedGridLargeWithExpertAdvice: "storyblok/ExpertTipsAndAdvice/FeaturedGridLargeWithExpertAdvice",

        DiyPoolCareBlock: "storyblok/ExpertTipsAndAdvice/DiyPoolCareBlock",

        // Shared components
        ProductGroupingLarge: "storyblok/Shared/ProductGroupingLarge",
        PoolCalculator: "storyblok/PoolCalculator",

        "secondary-nav-franchise": "storyblok/SecondaryHeader/SecondaryHeaderFranchise",
        "expert-card-large": "storyblok/ExpertCards/ExpertCardLarge",
        "cta-large-with-image": "storyblok/CTA/CTALargeWithImage",
        "cta-large-with-card-medium": "storyblok/CTA/CTALargeLBWithCardMedium",

        "hero-franchise": "storyblok/Hero/HeroFranchise",
        "location-details": "storyblok/Location/LocationDetails",
        "promotions-slider": "storyblok/Carousels/PromotionLargeSlider",
        "card-large-section": "storyblok/CardSections/CardFeatureLargeSection",
        "head-office-detail": "storyblok/HeadOfficeDetailBlock/HeadOfficeDetailBlock",
        "hero-banner": "storyblok/Hero/HeroTier1",
        "card-feature-intro-small": "storyblok/CardSections/CardFeatureIntroSmall",
        "brochure-download-form-component": "storyblok/FranchiseSales/BrochureDownloadFormComponent",

        // "section-image-video": "storyblok/Features/FeatureImageVideoRight",
        "section-image-video": "storyblok/Features/SectionImageVideo",
        "reviews-carousel": "storyblok/Testimonial/TestimonialCustomer",
        "nearest-location": "storyblok/Location/NearestLocationBlock",
        "service-area-fp-large": "storyblok/ServiceAreas/ServiceAreasFpLarge",

        "grid-card-borders": "storyblok/ExploreByCategory/Explore",

        "tier-three-hero": "storyblok/Hero/HeroTier3",
        "strip-heading": "storyblok/Headings/SingleColumnHeading",

        ctaLarge: "storyblok/CTA/CTALarge",

        faq: "storyblok/FaqServices/FaqServices",
        "tier-two-hero": "storyblok/Hero/HeroTier2",
        "tier-four-hero": "storyblok/Hero/HeroTier4",

        "table-large": "storyblok/Table/TableFixedPrice",
        "tier-six-hero": "storyblok/Hero/HeroTier6",
        "third-party-script": "storyblok/ThirdPartyScript/ThirdPartyScript",

        // Career template
        FeatureCardSlider: "storyblok/CardSections/CardFeatureSlider",
        ListSteps: "storyblok/List/ListSteps",
        StepLarge: "storyblok/Steps/StepsLarge",
        ZipPay: "storyblok/ZipPayComponent",

        // About us section
        AwardSection: "storyblok/About/AwardSection",
        QuoteLargePull: "storyblok/Quote/QuoteLargePullout",
        FactsLargeBlock: "storyblok/About/FactsLargeBlock",
        TeamLarge: "storyblok/About/TeamLarge",
        OurTeamBlock: "storyblok/About/OurTeam",
        FranchiseVideoCarousel: "storyblok/DiyVideos/VideoCarousel",
        OurValuesBlock: "storyblok/About/OurValuesBlock",

        // Global section
        CardArticleSection: "storyblok/Shared/CardArticleSection",
        CardManualArticleSection: "storyblok/Shared/CardManualArticleSection",
        TestimonialCarousel: "storyblok/Testimonial/TestimonialCarousel",
        TestimonialCarouselNew: "storyblok/Testimonial/TestimonialCarouselNew",
        RecommendedServices: "storyblok/Shared/RecommendedServices",
        ManualRecommendedServices: "storyblok/Shared/ManualRecommendedServices",
        IconStrip: "storyblok/List/ListFeature",
        IconStripSmall: "storyblok/List/ListFeatureIconSmall",
        FeatureCardSliderServices: "storyblok/CardSections/CardFeatureIntrolargeService",
        TestimonialBlock: "storyblok/Shared/TestimonialBlock",
        jotform: "storyblok/Forms/Jotform",

        Jobs: "storyblok/PageTemplate/Jobs",
        JobDetails: "storyblok/Jobs/JobDetails",

        FullWidthFaq: "storyblok/CMS/FullWidthFaq",

        // Promotions
        Promotions: "storyblok/PageTemplate/Promotions",
        PromotionsCarousel: "storyblok/Promotions/PromotionsCarousel",
        DynamicPromotionsBlock: "storyblok/Promotions/DynamicPromotionsBlock",
        PromotionGridBlock: "storyblok/Promotions/PromotionGridBlock",
        SinglePromotionBanner: "storyblok/Promotions/SinglePromotionBanner",

        MeetThePeople: "storyblok/About/MeetThePeople",

        // New component
        FeaturedCardCarousel: "storyblok/CMS/FeaturedCardCarousel",

        GrandOpeningBlock: "storyblok/Opening/OpeningBlock",
        SocialLinksBlock: "storyblok/Share/SocialLinksBlock",
        JoinTheTeamBlock: "storyblok/Share/JoinTheTeamBlock",
        DynamicTierFiveHero: "storyblok/Hero/DynamicTierFiveHero",
      },
    }),
    tailwind({ applyBaseStyles: false }),
    metaTags(),
  ],

  output: env.STORYBLOK_IS_PREVIEW === "yes" ? "server" : "static",
  ...(env.STORYBLOK_ENV === "development" && {
    vite: {
      plugins: [basicSsl()],
      server: {
        https: devServerHttps,
      },
      ssr: {
        noExternal: ["instantsearch.js"],
      },
    },
  }),

  adapter: useNetlifyAdapter
    ? netlify()
    : node({
        mode: "standalone",
      }),
});
