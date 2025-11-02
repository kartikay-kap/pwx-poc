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

export const toClient = async (formData, franchiseData) => {
  const {
    fullName = "",
    firstName = "",
    lastName = "",
    email = "",
    isCommercialQuery = "",
    hiddenFormName,
    isProdEnv,
  } = formData;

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
                    ${hiddenFormName.includes("_NZ") && isProdEnv !== "YES" ?
                    `
                    <p style="margin: 0 0 15px 0;">Dear user</p>
                    <p style="margin: 0 0 15px 0;">Unfortunately, we do not currently service your postcode.</p>
                    <p style="margin: 0 0 15px 0;">Thanks,<br>Poolwerx Marketing</p>
                    `
                    :
                    `
                    <p style="margin: 0 0 15px 0;">Hello ${
                      fullName || firstName
                    },</p>
                    <p style="margin: 0 0 15px 0;">Thank you for your request!</p>
                    <p style="margin: 0 0 15px 0;">We have received the details you provided and will contact you shortly.</p>
                    <p style="margin: 0 0 15px 0;">Best regards,<br>Poolwerx</p>
                    `
                  }


                    
                </td>
            </tr>
            <tr>
                <td style="padding: 0px 40px;">
                    <p style="margin: 0 0 15px 0; font-size: 10px;">${ hiddenFormName.includes("_US") ? `This email is intended only for the person or entity to which it is addressed and may contain information that is privileged, confidential or otherwise protected from disclosure. Dissemination, distribution, or copying of this email or the information herein by anyone other than the intended recipient, or an employee or agent responsible for delivering the message to the intended recipient, is prohibited. If you have received this email in error, please notify the sender immediately.` : `This e-mail (and its attachments) was designed for the intended recipient only. It contains confidential and copyright material of ${ABNText} and any of its related entities or third parties. Please let us know if it was sent to you in error and delete the communication.`}</p>
                </td>
            </tr>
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
let serviceEmail = "service@poolwerx.com.au"
let adminEmail = "admin@poolwerx.com.au"

if(hiddenFormName.includes("_US")) {
  marketingEmail = "digitalmarketing@poolwerx.com"
  serviceEmail = "service@poolwerx.com"
  adminEmail = "matthew.johnson@poolwerx.com"
}
else if(hiddenFormName.includes("_NZ")) {
  marketingEmail = "digitalmarketing@poolwerx.com.au"
  serviceEmail = "service@poolwerx.com.au"
  adminEmail = "admin@poolwerx.com.au"
}
const testEmail = isCommercialQuery === 'YES' ? ", diwas.bhattarai1@resolutiondigital.com.au" : '';
  // For production.
  const prodMailOptions = {
    from: `"Digital Marketing" <${marketingEmail}>`,
    bcc: marketingEmail + testEmail + hiddenFormName.includes("_US") ? ", corey.hulls@resolutiondigital.com.au" : "",
    replyTo:
      isCommercialQuery === "YES"
        ? serviceEmail
        : adminEmail,
    to: email,
    subject: "Thank you for submitting your request",
    html: emailTemplate,
  };

  // For testing porpuses
  const stageMailOptions = {
    from: `"Digital Marketing" <${marketingEmail}>`,
    replyTo: isCommercialQuery === 'YES' && (hiddenFormName.includes("_AU") || hiddenFormName.includes("_NZ")) ? 'jacqueline.hastwell@poolwerx.com.au' : "admin@poolwerx.com.au",
    bcc: marketingEmail + ",siddhanta.poudel@omnicommediagroup.com, isabelle.hatton@resolutiondigital.com.au, kritartha.kc@omnicommediagroup.com, diwas.bhattarai1@resolutiondigital.com.au, corey.hulls@resolutiondigital.com.au, jayson.jugueta@poolwerx.com.au",
    to: email,
    cc: `"Digital Marketing" <${marketingEmail}>`,
    subject: "[TEST] Thank you for submitting your request",
    html: emailTemplate,
  };

  const mailOptions = isProdEnv === "YES" ? prodMailOptions : stageMailOptions;

  const mailerResponse = await transporter.sendMail(mailOptions);
  return mailerResponse;
};
