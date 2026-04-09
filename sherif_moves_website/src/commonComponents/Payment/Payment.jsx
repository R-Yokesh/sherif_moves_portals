import { toast } from "react-toastify";
import { PostAPI } from "../../apiServices/ApiServices";

const Payment = {
  /**
   * Get plan type based on payment period
   */
  getPlanType: (paymentPeriod) => {
    switch (paymentPeriod.toLowerCase()) {
      case "monthly":
        return "monthly";
      case "quarterly":
        return "quarterly";
      case "yearly":
        return "annual";
      default:
        return "monthly";
    }
  },

  /**
   * Process payment flow
   */
  processPayment: async (paymentData, onSuccess, onError) => {
    const {
      studentId,
      batchId,
      branchId,
      paymentPeriod,
      courseName,
    } = paymentData;

    if (!batchId || !branchId) {
      toast.error("Batch or Branch information missing");
      onError?.();
      return;
    }

    const planType = Payment.getPlanType(paymentPeriod);

    const subscriptionPayload = {
      student_id: studentId,
      batch_id: batchId,
      branch_id: branchId,
      plan_type: planType,
    };

    console.log("Sending Payload:", subscriptionPayload);

    // CREATE SUBSCRIPTION
    PostAPI(
      {
        url: "/payment/create_subscription",
        data: subscriptionPayload,
      },
      (createRes) => {
        if (!createRes?.success) {
          // toast.error(createRes?.message || "Failed to create subscription");
          onError?.(createRes?.message);
          return;
        }

        const {
          subscription_id,
          razorpay_key,
          customer_name,
          customer_email,
          customer_contact,
        } = createRes.data;

        // OPEN RAZORPAY - use backend customer data
        Payment.openRazorpay(
          {
            key: razorpay_key,
            subscription_id: subscription_id,
            name: "Sherif Moves",
            description: "Batch Subscription",
            customer: {
              name: customer_name,
              email: customer_email,
              contact: customer_contact,
            },
            courseName: courseName,
          },
          onSuccess,
          onError
        );
      }
    );
  },

  /**
   * Open Razorpay payment modal
   */
  openRazorpay: (options, onSuccess, onError) => {
    // console.log("Razorpay Prefill (from backend):", options.customer);

    const razorpayOptions = {
      key: options.key,
      subscription_id: options.subscription_id,
      name: options.name,
      description: options.description,

      prefill: {
        name: options.customer?.name || "",
        email: options.customer?.email || "",
        contact: options.customer?.contact || "",
      },

      theme: {
        color: "#F97316",
      },

      handler: function (response) {
        const verifyData = {
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_subscription_id: response.razorpay_subscription_id,
          razorpay_signature: response.razorpay_signature,
        };

        // VERIFY PAYMENT
        PostAPI(
          {
            url: "/payment/verify_subscription",
            data: verifyData,
          },
          (verifyRes) => {
            if (verifyRes?.success) {
              // Pass both success data and course name
              onSuccess?.({
                ...verifyRes.data,
                courseName: options.courseName,
              });
            } else {
              // toast.error(verifyRes?.message || "Payment verification failed");
              onError?.(verifyRes?.message);
            }
          }
        );
      },
    };

    const rzp = new window.Razorpay(razorpayOptions);
    rzp.open();
  },
};

export default Payment;