export const emailOtpTemplate = ({ name, otp }) => {
  const formattedOtp = otp.split("").map(
    digit => `
      <td align="center" style="
        border:1px solid #F97316;
        border-radius:6px;
        width:45px;
        height:45px;
        font-size:20px;
        font-weight:bold;
        color:#333;
        background:#ffffff;
      ">
        ${digit}
      </td>
    `
  ).join("");

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <title>Your OTP</title>
  </head>

  <body style="margin:0; padding:0; background:#f3e8dc; font-family:Arial, sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">

          <!-- Main Card -->
          <table width="600" cellpadding="0" cellspacing="0"
            style="background:#ffffff; margin:30px 0; border-radius:10px; overflow:hidden;">

            <!-- Header -->
            <tr>
              <td style="padding:25px 30px 10px 30px;">
                <h2 style="color:#F97316; margin:0;">
                  Welcome to Sherif Moves! 🎉
                </h2>
                <p style="margin:8px 0 0 0; color:#555;">
                  We received a request to verify your account.
                </p>
              </td>
            </tr>

            <!-- Greeting -->
            <tr>
              <td style="padding:10px 30px;">
                <p style="margin:0; font-size:16px;">
                  Hi <strong style="color:#F97316;">${name || "Student"}</strong>,
                </p>
                <p style="margin-top:8px; color:#555;">
                  To continue, please use the One-Time Password (OTP) below:
                </p>
              </td>
            </tr>

            <!-- OTP Section -->
            <tr>
              <td align="center" style="background:#f7d3ad; padding:25px 0;">
                <h3 style="margin:0 0 15px 0; color:#F97316;">
                  Your OTP
                </h3>

                <table cellpadding="5" cellspacing="8">
                  <tr>
                    ${formattedOtp}
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer Content -->
            <tr>
              <td style="padding:20px 30px; color:#555;">
                <p style="margin:0;">
                  This OTP is valid for the next <strong>10 minutes</strong>.
                  Please do not share this code with anyone.
                </p>

                <p style="margin-top:20px;">
                  Thanks,<br/>
                  <strong>Sherif Moves</strong>
                </p>
              </td>
            </tr>

          </table>

          <!-- Bottom Footer -->
          <table width="600" cellpadding="0" cellspacing="0">
            <tr>
              <td align="center" style="font-size:12px; color:#777;">
                © ${new Date().getFullYear()} Sherif Moves. All rights reserved
              </td>
            </tr>
          </table>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `;
};