// Default templates
import { toClient as defaultTemplateToClient } from "./templates/to-client.mjs";
import { toTeamOrFP as defaultTemplateToFranchise } from "./templates/to-team-fp.mjs";
import { toTeamOrFP as defaultTemplateToFranchiseNotFound } from "./templates/to-team-no-fp.mjs";
import { toClient as defaultTemplateToClientFranchiseNotFound } from "./templates/to-client-no-fp-generic.mjs";

// Request a quote templates
import { toClient as requestQuoteClient } from "./templates/client-request-quote.mjs";
import { toClient as requestQuoteClientFranchiseNotFound } from "./templates/client-request-quote-no-fp.mjs";
import { toTeamOrFP as requestQuoteFranchise } from "./templates/fp-request-quote.mjs";
import { toTeamOrFP as requestQuoteFranchiseNotFound } from "./templates/fp-request-quote-no-fp.mjs";

// Contact us templates
import { toClient as contactUsClient } from "./templates/client-contact-us.mjs";
import { toTeamOrFP as contactUsFranchise } from "./templates/fp-contact-us.mjs";
import { toTeamOrFP as contactUsFranchiseNotFound } from "./templates/fp-contact-us-no-fp.mjs";

// Promotion templates
import { toClient as promotionsClient } from "./templates/client-promotions.mjs";
import { toTeamOrFP as promotionsFranchise } from "./templates/fp-promotions.mjs";
import { toTeamOrFP as promotionsFranchiseNotFound } from "./templates/fp-promotions-no-fp.mjs";

// Wellness Promotions templates
import { toClient as wellnessPromotionsClient } from "./templates/client-wellness-promotions.mjs";
import { toClient as wellnessPromotionsClientFranchiseNotFound } from "./templates/client-wellness-promotions-no-fp.mjs";
import { toTeamOrFP as wellnessPromotionsFranchise } from "./templates/fp-wellness-promotions.mjs";
import { toTeamOrFP as wellnessPromotionsFranchiseNotFound } from "./templates/fp-wellness-promotions-no-fp.mjs";

// Healthy Pool templates
import { toClient as healthyPoolClient } from "./templates/client-healthy-pool.mjs";
import { toClient as healthyPoolClientFranchiseNotFound } from "./templates/client-healthy-pool-no-fp.mjs";
import { toTeamOrFP as healthyPoolFranchise } from "./templates/fp-healthy-pool.mjs";
import { toTeamOrFP as healthyPoolFranchiseNotFound } from "./templates/fp-healthy-pool-no-fp.mjs";


export const notFoundFranchiseClientManager = async (
  formData,
  franchiseData
) => {
  const { hiddenFormName } = formData;
  const emailTemplate = await getNotFoundFanchiseClientMailTemplate(
    hiddenFormName,
    formData,
    franchiseData
  );
  console.log(
    "email handler for notFoundFranchiseClientManager ===>",
    emailTemplate
  );
};

const getNotFoundFanchiseClientMailTemplate = async (
  formType,
  formData,
  franchiseData
) => {
  switch (formType) {
    case "RequestAQuote_AU":
    case "RequestAQuoteModal_NZ":
      return await requestQuoteClientFranchiseNotFound(formData, franchiseData);
    case "WellnessPromotions_AU":
      return await wellnessPromotionsClientFranchiseNotFound(formData, franchiseData);
    case "HealthyPoolPlanRequest_AU":
    case "HealthyPoolPlanRequest_NZ":
      return await healthyPoolClientFranchiseNotFound(formData, franchiseData);
    case "ContactUsModal_NZ":
    case "ContactUsInPage_NZ":
    case "ContactUsModal_AU":
    case "ContactUsInPage_AU":
    case "ContactUsModal_US":
    case "ServiceEnquiry_AU":
    case "ServiceEnquiryModal_NZ":
    default:
      return await defaultTemplateToClientFranchiseNotFound(
        formData,
        franchiseData
      );
  }
};

export const clientMailerManager = async (formData, franchiseData) => {
  const { hiddenFormName } = formData;
  const emailTemplate = await getClientMailTemplate(
    hiddenFormName,
    formData,
    franchiseData
  );
  console.log("email handler for clientMailerManager ===>", emailTemplate);
};

const getClientMailTemplate = async (formType, formData, franchiseData) => {
  switch (formType) {
    case "Promotions_AU":
    case "Promotions_NZ":
    case "Promotions_US":
    case "HeatingPromotions_AU":
      return await promotionsClient(formData, franchiseData);
    case "WellnessPromotions_AU":
      return await wellnessPromotionsClient(formData, franchiseData);
    case "HealthyPoolPlanRequest_AU":
    case "HealthyPoolPlanRequest_NZ":
      return await healthyPoolClient(formData, franchiseData);
    case "ContactUsModal_NZ":
    case "ContactUsInPage_NZ":
    case "ContactUsModal_AU":
    case "ContactUsInPage_AU":
    case "ContactUsModal_US":
      return await contactUsClient(formData, franchiseData);
    case "RequestAQuote_AU":
    case "RequestAQuoteModal_NZ":
      return await requestQuoteClient(formData, franchiseData);
    case "ServiceEnquiry_AU":
    case "ServiceEnquiryModal_NZ":
    default:
      return await defaultTemplateToClient(formData, franchiseData);
  }
};

export const franchiseMailerManager = async (formData, franchiseData) => {
  const { hiddenFormName } = formData;
  const emailHandler = await getFranchiseMailTemplate(
    hiddenFormName,
    formData,
    franchiseData
  );
  console.log("email handler for franchiseMailerManager ===>", emailHandler);
};

const getFranchiseMailTemplate = async (formType, formData, franchiseData) => {
  switch (formType) {
    case "Promotions_AU":
    case "HeatingPromotions_AU":
    case "Promotions_NZ":
    case "Promotions_US":
      return await promotionsFranchise(formData, franchiseData);
    case "WellnessPromotions_AU":
      return await wellnessPromotionsFranchise(formData, franchiseData);
    case "HealthyPoolPlanRequest_AU":
    case "HealthyPoolPlanRequest_NZ":
      return await healthyPoolFranchise(formData, franchiseData);
    case "ContactUsModal_NZ":
    case "ContactUsInPage_NZ":
    case "ContactUsModal_AU":
    case "ContactUsInPage_AU":
    case "ContactUsModal_US":
      return await contactUsFranchise(formData, franchiseData);
    case "RequestAQuote_AU":
    case "RequestAQuoteModal_NZ":
      return await requestQuoteFranchise(formData, franchiseData);
    case "ServiceEnquiry_AU":
    case "ServiceEnquiryModal_NZ":
    default:
      return await defaultTemplateToFranchise(formData, franchiseData);
  }
};

export const notFoundFranchiseManager = async (formData, franchiseData) => {
  const { hiddenFormName } = formData;
  const emailHandler = await getFranchiseNotFoundMailTemplate(
    hiddenFormName,
    formData,
    franchiseData
  );

  console.log("email handler for notFoundFranchiseManager ===>", emailHandler);
};

const getFranchiseNotFoundMailTemplate = async (
  formType,
  formData,
  franchiseData
) => {
  switch (formType) {
    case "Promotions_AU":
    case "HeatingPromotions_AU":
    case "Promotions_NZ":
    case "Promotions_US":
      return await promotionsFranchiseNotFound(formData, franchiseData);
    case "WellnessPromotions_AU":
      return await wellnessPromotionsFranchiseNotFound(formData, franchiseData);
    case "HealthyPoolPlanRequest_AU":
    case "HealthyPoolPlanRequest_NZ":
      return await healthyPoolFranchiseNotFound(formData, franchiseData);
    case "ContactUsModal_NZ":
    case "ContactUsInPage_NZ":
    case "ContactUsModal_AU":
    case "ContactUsInPage_AU":
    case "ContactUsModal_US":
      return await contactUsFranchiseNotFound(formData, franchiseData);
    case "RequestAQuote_AU":
    case "RequestAQuoteModal_NZ":
      return await requestQuoteFranchiseNotFound(formData, franchiseData);
    case "ServiceEnquiry_AU":
    case "ServiceEnquiryModal_NZ":
    default:
      return await defaultTemplateToFranchiseNotFound(formData, franchiseData);
  }
};
