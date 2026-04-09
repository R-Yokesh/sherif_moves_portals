import Razorpay from "razorpay";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_TESTKEY_ID,        
    key_secret: process.env.RAZORPAY_TESTKEY_SECRET 
});

export default razorpay;
