import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "../../assets/css/ConfirmEnrollment.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import { PostAPI } from "../../apiServices/ApiServices";
import Payment from "../../commonComponents/Payment/Payment";
import EnrollSuccessModal from "../../commonComponents/PopupModals/EnrollSuccessModal";

const ConfirmEnrollment = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;
  const selectedBatch = location.state?.selectedBatch;

  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successCourseName, setSuccessCourseName] = useState("");

  /* ── Fetch student ───────────────────────── */
  useEffect(() => {
    if (!email) return;

    PostAPI(
      { url: "/website/students/find-by-email", data: { email } },
      (response) => {
        setLoading(false);

        if (response?.success) {
          setStudentData(response.data);
        } else {
          toast.error(response?.message || "Failed to fetch student data");
        }
      }
    );
  }, [email]);

  if (loading) return <p style={{ textAlign: "center" }}>Loading...</p>;
  if (!studentData) return <p style={{ textAlign: "center" }}>No data found</p>;

  /* ── Logic ───────────────────────── */
  const alreadyEnrolled = studentData.is_assigned === 1;

  const isEnrolled = Boolean(studentData.batch?.name);
  const batchLabel = isEnrolled ? "Enrolled Batch" : "Selected Batch";

  const displayBatch = isEnrolled
    ? { name: studentData.batch?.name, fees: studentData.batch?.fees }
    : { name: selectedBatch?.batchName, fees: null };

  const displayBranch = isEnrolled
    ? studentData.branch?.name
    : selectedBatch?.branchName;

  const resolvedBatchId = isEnrolled
    ? studentData.batch?.id
    : selectedBatch?.batchId;

  const resolvedBranchId = isEnrolled
    ? studentData.branch?.id
    : selectedBatch?.branchId;

  const isPaid = studentData.payment_status === "Paid";

  /* ── Payment Handlers ───────────────────────── */
  const handlePaymentSuccess = (data) => {
    setIsPaymentProcessing(false);

    const courseName = data?.courseName || displayBatch.name || "";
    setSuccessCourseName(courseName);
    setShowSuccessModal(true);
  };

  const handlePaymentError = (errorMessage) => {
    setIsPaymentProcessing(false);
    toast.error(errorMessage || "Payment failed. Please try again.");
  };

  const handleProceedToPay = () => {
    if (isPaymentProcessing) return;

    setIsPaymentProcessing(true);

    const paymentData = {
      studentId: studentData.id,
      batchId: resolvedBatchId,
      branchId: resolvedBranchId,
      paymentPeriod: "Monthly",
      userDetails: {
        name: studentData.student_name,
        email: studentData.email,
        contact: studentData.mobile_no,
      },
      courseName: displayBatch.name,
    };

    Payment.processPayment(paymentData, handlePaymentSuccess, handlePaymentError);
  };

  const handleModalClose = () => {
    setShowSuccessModal(false);
    navigate("/courses");
  };

  /* ── Render ───────────────────────── */
  return (
    <>
      <section className="cet-wrapper">
        <div className="cet-container">
          <h2 className="cet-title">Existing Student Login</h2>

          <p className="cet-subtitle">
            Welcome back! Log in with your registered details to access your
            classes, schedule, and learning progress.
          </p>

          <div className={`cet-card ${isPaymentProcessing ? "processing" : ""}`}>

            {/* ERROR MESSAGE */}
            {alreadyEnrolled && (
              <p
                style={{
                  color: "red",
                  textAlign: "center",
                  fontWeight: "500",
                  marginBottom: "20px",
                }}
              >
                You can’t enroll in a New Batch because you’re already enrolled in a Batch!
              </p>
            )}

            {/* EMAIL */}
            <div className="cet-field">
              <label>
                Registered Email ID <span>*</span>
              </label>

              <div className="cet-mobile-row">
                <div className="cet-mobile-input">
                  <input value={studentData.email} readOnly />
                </div>

                <div className="cet-verified">✔ Verified</div>
              </div>
            </div>

            {/* GRID */}
            <div className="cet-grid">

              {/* BATCH */}
              <div className="cet-field">
                <label>{batchLabel}</label>

                <div className="cet-batch-box">
                  <div>
                    <h4>{displayBatch.name || "—"}</h4>
                    <p>
                      <span className="cet-level">{displayBranch || "—"}</span>
                    </p>
                  </div>

                  {/* <div className="cet-seats">
                    <span className="cet-dot"></span>
                    Seats Available
                  </div> */}
                </div>
              </div>

              {/* NAME */}
              <div className="cet-field">
                <label>Name</label>
                <input value={studentData.student_name} readOnly />
              </div>

            </div>

            {/* FEES */}
            {displayBatch.fees != null && (
              <div className="cet-field">
                <label>Monthly Fees</label>

                <div className="cet-fees-row">
                  <span className="cet-fee-amount">
                    ₹{Number(displayBatch.fees).toFixed(2)}
                  </span>

                  <span
                    className={`cet-fee-status ${
                      isPaid ? "paid" : "pending"
                    }`}
                  >
                    {studentData.payment_status}
                  </span>
                </div>
              </div>
            )}

            {/* FOOTER */}
 {/* FOOTER */}
<div className="cet-footer">

  {alreadyEnrolled ? (

    <button
      className="cet-confirm-btn"
      onClick={() => navigate("/courses")}
    >
      <span>Go to Dashboard</span>
      <img src={ArrowIcon} alt="arrow" />
    </button>

  ) : (

    <button
      className={`cet-confirm-btn ${
        isPaymentProcessing ? "cet-confirm-btn-loading" : ""
      }`}
      onClick={handleProceedToPay}
      disabled={isPaymentProcessing}
    >
      <span>
        {isPaymentProcessing ? "Processing..." : "Proceed to Pay"}
      </span>

      {isPaymentProcessing ? (
        <div className="ptf-spinner" />
      ) : (
        <img src={ArrowIcon} alt="arrow" />
      )}
    </button>

  )}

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

export default ConfirmEnrollment;