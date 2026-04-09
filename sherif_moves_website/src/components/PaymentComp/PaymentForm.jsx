import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "../../assets/css/PaymentForm.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import { GetAPI } from "../../apiServices/ApiServices";
import Payment from "../../commonComponents/Payment/Payment";
import EnrollSuccessModal from "../../commonComponents/PopupModals/EnrollSuccessModal";

const PaymentForm = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const studentId = location.state?.studentId;
  const courseName = location.state?.courseName || "";

  const [formData, setFormData] = useState({
    name: "",
    dob: "",
    contact: "",
    email: "",
    paymentPeriod: "Monthly",
  });

  const [batchInfo, setBatchInfo] = useState({
    batch_name: "Loading...",
    level: "",
    frequency: "",
    fees: "0.00",
    branch_name: "",
    batch_id: null,
    branch_id: null,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);

  // Modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successCourseName, setSuccessCourseName] = useState("");

  // ===============================
  // FETCH STUDENT DATA
  // ===============================
  useEffect(() => {
    if (!studentId) {
      setError("No student ID found. Please register first.");
      setLoading(false);
      toast.error("Missing student information");
      return;
    }

    GetAPI(`/website/students/${studentId}`, (response) => {
      if (response.success && response.data) {
        const student = response.data;

        let formattedDob = "";
        if (student.date_of_birth) {
          const date = new Date(student.date_of_birth);
          formattedDob = `${date
            .getDate()
            .toString()
            .padStart(2, "0")}/${(date.getMonth() + 1)
            .toString()
            .padStart(2, "0")}/${date.getFullYear()}`;
        }

        setFormData({
          name: student.student_name || "",
          dob: formattedDob,
          contact: student.mobile_no || "",
          email: student.email || "",
          paymentPeriod: "Monthly",
        });

        setBatchInfo({
          batch_name: student.batch_name || "Unknown Batch",
          level: student.level || "",
          frequency: student.frequency || "",
          fees: student.fees || "0.00",
          branch_name: student.branch_name || "—",
          batch_id: student.batch_id || null,
          branch_id: student.branch_id || null,
        });
      } else {
        setError(response.message || "Failed to load student data");
        toast.error("Could not fetch student details");
      }
      setLoading(false);
    });
  }, [studentId]);

  // ===============================
  // INPUT CHANGE
  // ===============================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ===============================
  // PAYMENT SUCCESS
  // ===============================
  const handlePaymentSuccess = (data) => {
    setIsPaymentProcessing(false);

  const modalCourseName = data?.courseName || batchInfo.batch_name;

    setSuccessCourseName(modalCourseName);
    setShowSuccessModal(true);
  };

  // ===============================
  // PAYMENT ERROR
  // ===============================
  const handlePaymentError = (errorMessage) => {
    setIsPaymentProcessing(false);
    console.error("Payment failed:", errorMessage);
    toast.error("Payment failed. Please try again.");
  };

  // ===============================
  // MODAL CLOSE
  // ===============================
  const handleModalClose = () => {
    setShowSuccessModal(false);
    navigate("/courses");
  };

  // ===============================
  // PROCEED TO PAY
  // ===============================
  const handleProceedToPay = () => {
    if (isPaymentProcessing) return;

    setIsPaymentProcessing(true);

    const paymentData = {
      studentId,
      batchId: batchInfo.batch_id,
      branchId: batchInfo.branch_id,
      paymentPeriod: formData.paymentPeriod,
      userDetails: {
        name: formData.name,
        email: formData.email,
        contact: formData.contact,
      },
      courseName: batchInfo.batch_name,
    };

    Payment.processPayment(
      paymentData,
      handlePaymentSuccess,
      handlePaymentError
    );
  };

  // ===============================
  // LOADING STATE
  // ===============================
  if (loading) {
    return (
      <section className="ptf-wrapper">
        <div className="ptf-container">
          <h2 className="ptf-title">Payment</h2>
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            Loading student & batch information...
          </div>
        </div>
      </section>
    );
  }

  // ===============================
  // ERROR STATE
  // ===============================
  if (error) {
    return (
      <section className="ptf-wrapper">
        <div className="ptf-container">
          <h2 className="ptf-title">Payment</h2>
          <div style={{ textAlign: "center", color: "#dc2626", padding: "40px 0" }}>
            {error}
            <br />
            <br />
            <button
              className="ptf-pay-btn"
              onClick={() => navigate(-1)}
              style={{ width: "auto", padding: "12px 28px" }}
            >
              Go Back
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ===============================
  // MAIN UI
  // ===============================
  return (
    <>
      <section className="ptf-wrapper">
        <div className="ptf-container">
          <h2 className="ptf-title">Payment</h2>

          <div className={`ptf-card ${isPaymentProcessing ? "processing" : ""}`}>
            {/* Batch Info */}
            <div className="ptf-batch-section">
              <p className="ptf-selected-label">Selected Batch</p>
              <div className="ptf-batch-box">
                <div>
                  <h4>{batchInfo.batch_name}</h4>
                  <p>
                    <span className="ptf-level">
                      {batchInfo.level || "—"}
                    </span>
                    {batchInfo.frequency ? ` – ${batchInfo.frequency}` : ""}
                  </p>
                </div>
              </div>
            </div>

            {/* FORM */}
            <div className="ptf-grid">
              <div className="ptf-field">
                <label>Name</label>
                <input value={formData.name} readOnly />
              </div>

              <div className="ptf-field">
                <label>Date of Birth</label>
                <input value={formData.dob} readOnly />
              </div>

              <div className="ptf-field">
                <label>Contact Number</label>
                <input value={formData.contact} readOnly />
              </div>

              <div className="ptf-field">
                <label>Email</label>
                <input value={formData.email} readOnly />
              </div>

              <div className="ptf-field">
                <label>Payment Period</label>
                <select
                  name="paymentPeriod"
                  value={formData.paymentPeriod}
                  onChange={handleChange}
                  disabled={isPaymentProcessing}
                >
                  <option>Monthly</option>
                  {/* <option>Quarterly</option>
                  <option>Yearly</option> */}
                </select>
              </div>

              <div className="ptf-field">
                <label>Batch Fees</label>
                <div className="ptf-fee-box">
                  ₹{Number(batchInfo.fees).toFixed(2)}
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <div className="ptf-footer">
              <div className="ptf-total">
                Total Fees{" "}
                <span>₹{Number(batchInfo.fees).toFixed(2)}</span>
              </div>

              <button
                className={`ptf-pay-btn ${
                  isPaymentProcessing ? "ptf-pay-btn-loading" : ""
                }`}
                onClick={handleProceedToPay}
                disabled={isPaymentProcessing}
              >
                <span className="ptf-btn-text">
                  {isPaymentProcessing ? "Processing..." : "Proceed to pay"}
                </span>

                {isPaymentProcessing ? (
                  <div className="ptf-spinner"></div>
                ) : (
                  <img src={ArrowIcon} alt="arrow" />
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SUCCESS MODAL */}
      <EnrollSuccessModal
        isOpen={showSuccessModal}
        onClose={handleModalClose}
        courseName={successCourseName}
      />
    </>
  );
};

export default PaymentForm;