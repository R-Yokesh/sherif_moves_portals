export const tutorWelcomeTemplate = ({ name, email, password }) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Welcome to the Tutor Portal</title>
      </head>
      <body style="margin:0; padding:0; background-color:#f8f9fa;">
        <table width="100%" cellpadding="0" cellspacing="0" style="font-family: 'Segoe UI', Arial, sans-serif;">
          <tr>
            <td align="center" style="padding: 40px 0;">
              <table width="600" cellpadding="0" cellspacing="0" 
                style="background-color:#ffffff; border: 1px solid #e1e4e8; border-radius: 8px; overflow:hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                
                <!-- Header -->
                <tr>
                  <td style="background-color:#0056b3; padding:25px; text-align:center; color:#ffffff;">
                    <h1 style="margin:0; font-size: 24px;">Tutor Onboarding</h1>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding:40px; color:#24292e; line-height: 1.6;">
                    <h2 style="margin-top:0; color:#0056b3;">Welcome, ${name}!</h2>
                    <p>We are excited to have you on board. An account has been created for you on our management portal.</p>
                    
                    <p style="font-weight: bold; margin-bottom: 10px;">Your Access Credentials:</p>
                    <table width="100%" cellpadding="12" cellspacing="0" 
                      style="background-color:#f1f8ff; border: 1px dashed #0056b3; border-radius: 6px; margin-bottom: 20px;">
                      <tr>
                        <td width="30%"><strong>Login Email:</strong></td>
                        <td>${email}</td>
                      </tr>
                      <tr>
                        <td><strong>Password:</strong></td>
                        <td><code style="background:#fff; padding:2px 5px; border:1px solid #ccc;">${password}</code></td>
                      </tr>
                    </table>

                    <p><strong>Next Steps:</strong></p>
                    <ul style="padding-left: 20px;">
                      <li>Log in to your dashboard.</li>
                      <li>Update your profile details.</li>
                      <li><strong>Change your password</strong> immediately after your first login for security.</li>
                    </ul>

                    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                      <p style="margin:0; font-size: 14px; color:#586069;">
                        If you have any questions, please contact the administration department.
                      </p>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color:#f6f8fa; padding:20px; text-align:center; font-size:12px; color:#6a737d;">
                    &copy; ${new Date().getFullYear()} Management System. All rights reserved.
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