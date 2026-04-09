import axios from "axios";
 
export const sendOTPviaMSG91 = async (mobile, otp) => {
  try {
    const formattedMobile = `91${mobile}`;
 
    const response = await axios.post(
      process.env.MSG91_BASE_URL,
      {
        template_id: process.env.MSG91_TEMPLATE_ID,
        short_url: "1",
        short_url_expiry: "300",
        realTimeResponse: "1",
        recipients: [
          {
            mobiles: formattedMobile,
            var: otp // maps to ##var##
          }
        ]
      },
      {
        headers: {
          authkey: process.env.MSG91_AUTH_KEY,
          "Content-Type": "application/json"
        }
      }
    );
 
    console.log("MSG91 SMS Response:", response.data);
 
    if (response.data?.type !== "success") {
      throw new Error(response.data?.message || "MSG91 SMS failed");
    }
 
    return { success: true };
  } catch (error) {
    console.error(
      "MSG91 SMS Error:",
      error.response?.data || error.message
    );
    return { success: false };
  }
};
 