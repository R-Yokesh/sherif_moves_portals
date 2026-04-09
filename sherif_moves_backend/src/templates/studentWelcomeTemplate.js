export const studentWelcomeTemplate = ({ name, email, password }) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Welcome to Sherif Moves</title>
      </head>
      <body style="margin:0; padding:0; background:#f4f6f8;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0"
                style="background:#ffffff; margin-top:30px; border-radius:8px; overflow:hidden;">

                <!-- Header -->
                <tr>
                  <td style="background:#F97316; padding:22px; color:#ffffff; text-align:center;">
                    <h2 style="margin:0; font-family:Arial, sans-serif;">
                      Welcome to Sherif Moves
                    </h2>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:30px; font-family:Arial, sans-serif; color:#333;">
                    <h3 style="margin-top:0;">Hi ${name},</h3>

                    <p>
                      Get ready to move and groove 💃🕺<br/>
                      Your student account has been created successfully!
                    </p>

                    <p style="margin-top:20px;"><strong>Your Login Details</strong></p>

                    <table cellpadding="10" cellspacing="0"
                      style="background:#fff6f0; border:1px solid #ffd8c2; width:100%; border-radius:4px;">
                      <tr>
                        <td style="width:120px;"><strong>Email</strong></td>
                        <td>${email}</td>
                      </tr>
                      <tr>
                        <td><strong>Password</strong></td>
                        <td>${password}</td>
                      </tr>
                    </table>

                    <p style="margin-top:20px;">
                      For security reasons, please log in and change your password after your first login.
                    </p>

                    <!-- CTA Button -->
                    <div style="text-align:center; margin:30px 0;">
                      <a href="#"
                        style="background:#F97316; color:#ffffff; text-decoration:none;
                        padding:12px 24px; border-radius:6px; font-weight:bold; display:inline-block;">
                        Start Your First Class
                      </a>
                    </div>

                    <p style="font-size:14px; color:#777;">
                      If you did not expect this email, you can safely ignore it.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#fdf1ea; padding:15px; text-align:center;
                    font-size:12px; color:#777;">
                    © ${new Date().getFullYear()} Sherif Moves · All rights reserved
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
