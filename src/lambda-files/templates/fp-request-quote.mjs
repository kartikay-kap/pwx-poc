import { createTransport } from "nodemailer";
import { SES, SendRawEmailCommand } from "@aws-sdk/client-ses";

const ses = new SES({
  apiVersion: "2010-12-01",
  region: "ap-southeast-2",
});

let transporter = createTransport({
  SES: {
    ses,
    aws: { SendRawEmailCommand },
  },
});

export const toTeamOrFP = async (formData, franchiseData) => {
  const {
    name: { first = "", last = "" },
    tellUsAQuestion = "N/A",
    email = "N/A",
    phoneNumber = "N/A",
    item_name = "N/A",
    item_brand = "N/A",
    parentURL = "N/A",
    addressLine1 = "N/A",
    addressLine2 = "N/A",
    suburb = "N/A",
    postCode = "N/A",
    country = "N/A",
    state = "N/A",
    hiddenFormName,
    isProdEnv,
  } = formData;
  const { contact, tradingName } = franchiseData;

  let ABNText = "Poolwerx Corporation Pty Ltd, (ABN 94 061 535 493)"
  let phoneNum = "1800 009 000"
  if(hiddenFormName.includes("_NZ")) {
    phoneNum = "0800 543 419"
    ABNText = "POOLWERX NZ PTY LTD, (ABN 15 010 579 674)"
  }
  if(hiddenFormName.includes("_US")) {
    phoneNum = "1800 407 6657"
  }

  const emailTemplate = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Poolwerx Email</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff;">
    <div style="width: 100%; max-width: 600px; margin: 0 auto; font-family: 'Montserrat', serif;">
        <table cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse;">
            <!-- Top Border -->
            <tr>
                <td style="background-color: #ffffff; text-align: center; padding: 10px 0;">
                    <div style="font-size: 0; line-height: 0;">
                        <img src="https://public-poolwerx-assets.s3.ap-southeast-2.amazonaws.com/images/email-template-pattern-top.png" alt="email-template-pattern-top">
                    </div>
                </td>
            </tr>
            <!-- Logo Section -->
            <tr>
                <td style="padding: 20px; text-align: center;">
                    <img src="https://public-poolwerx-assets.s3.ap-southeast-2.amazonaws.com/images/poolwerx-logo.png" alt="Poolwerx Logo" style="max-width: 200px; height: auto;">
                </td>
            </tr>
            <!-- Content Section -->
            <tr>
                <td style="padding: 0px 40px;">
                 ${
                   isProdEnv !== "YES"
                     ? `<p>This email will be set to "${tradingName}" <${contact?.email}></p>`
                     : ``
                 }
                    <p style="margin: 0 0 15px 0;">Hello,</p>
                    <p style="margin: 0 0 15px 0;">A person in your territory has requested a quote for the following product:</p>
                    <p style="margin: 0 0 15px 0;"><strong>${item_brand} ${item_name}</strong></p>
                    <p style="margin: 0 0 15px 0;">The client submitted this quote on:<br>${parentURL}<br></p>
                    <p style="margin: 0 0 15px 0;"><strong>Their details are as follows:</strong><br></p>
                </td>
            </tr>
            <tr>
                <td style="padding: 0px 40px;">
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">First Name:</strong> ${first}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Last Name:</strong> ${last}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Email:</strong> ${email}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Address 1:</strong> ${addressLine1}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Address 2:</strong> ${addressLine2}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Suburb:</strong> ${suburb}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Postcode:</strong> ${postCode}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">${
                      hiddenFormName.includes("_AU") ? "State" : "Province"
                    }:</strong> ${state}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Country:</strong> ${country}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Phone Number:</strong> ${phoneNumber && phoneNumber.full
                      ? phoneNumber.full
                      : phoneNumber}</p>
                    <p style="margin: 0 0 15px 0; font-weight: 400;"><strong style="font-weight: 600;">Comments:</strong> ${tellUsAQuestion}</p>
                </td>
            </tr>
            <tr>
                <td style="padding: 0px 40px;">
                    <p style="margin: 0 0 15px 0;">Please feel free to reach out to the Marketing Team if you have any questions about this lead.</p>
                    <p style="margin: 0 0 15px 0;">Best Regards,<br>Poolwerx Marketing</p>
                </td>
            </tr>
            <tr>
                <td style="padding: 0px 40px;">
                    <p style="margin: 0 0 15px 0; font-size: 10px;">This e-mail (and its attachments) was designed for the intended recipient only. It contains confidential and copyright material of ${ABNText} and any of its related entities or third parties. Please let us know if it was sent to you in error and delete the communication.</p>
                </td>
            </tr>
            <!-- Footer Logos -->
        </table>
        <table style="width: 100%; padding: 20px;">
            <tr>
            <td style="padding: 20px;">
            <img src="https://public-poolwerx-assets.s3.ap-southeast-2.amazonaws.com/images/poolwerx-logo.png" alt="Poolwerx Logo" style="max-width: 150px; height: auto; margin-bottom: 10px;"><br>
            <a href="${
              'tel:'+phoneNum
            }" style="color: #007F98; text-decoration: none;"><img
                    src="https://public-poolwerx-assets.s3.ap-southeast-2.amazonaws.com/images/icon-phone.png" alt="Icon Phone"> ${phoneNum}</a>
        </td>
                <td style="padding: 20px; text-align: right;">
                    <img src="https://public-poolwerx-assets.s3.ap-southeast-2.amazonaws.com/images/award-img.png" alt="Poolwerx Logo" style="max-width: 259px; height: auto; margin-bottom: 10px;"><br>
                </td>
            </tr>
        </table>
            <!-- Bottom Border -->
        <table>
            <tr>
                <td style="background-color: #ffffff; text-align: center; padding: 10px 0;">
                    <div style="font-size: 0; line-height: 0;">
                        <img src="https://public-poolwerx-assets.s3.ap-southeast-2.amazonaws.com/images/email-template-pattern-bottom.png" alt="email-template-pattern-bottom">
                    </div>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>`;


let marketingEmail = "digitalmarketing@poolwerx.com.au"
let otherEmail = ""

if(formData?.region?.toLowerCase() === 'us') {
  marketingEmail = "digitalmarketing@poolwerx.com"
  otherEmail = "matthew.johnson@poolwerx.com"
}
else if(formData?.region?.toLowerCase() === 'nz') {
  marketingEmail = "digitalmarketing@poolwerx.com.au"
}

  // For production.
  const prodMailOptions = {
    from: `"Digital Marketing" <${marketingEmail}>`,
    to: `"${tradingName}" <${contact?.email}>`,
    replyTo: email,
    bcc: marketingEmail + formData?.region?.toLowerCase() === 'us' ? ", corey.hulls@resolutiondigital.com.au" : "",
    subject: "Request a quote",
    html: emailTemplate,
  };

  // For testing porpuses
  const stageMailOptions = {
    from: `"Digital Marketing" <${marketingEmail}>`,
    bcc: marketingEmail,
    replyTo: email,
    to: "siddhanta.poudel@omnicommediagroup.com, isabelle.hatton@resolutiondigital.com.au, kritartha.kc@omnicommediagroup.com, diwas.bhattarai1@resolutiondigital.com.au, corey.hulls@resolutiondigital.com.au, jayson.jugueta@poolwerx.com.au",
    subject: "[TEST] Request a quote",
    html: emailTemplate,
  };

  const mailOptions = isProdEnv === "YES" ? prodMailOptions : stageMailOptions;
  const mailerResponse = await transporter.sendMail(mailOptions);
  return mailerResponse;
};
