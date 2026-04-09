import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/css/EnrollRegisterForm.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import { PostAPI } from "../../apiServices/ApiServices";
import VerifyOtpModal from "../../commonComponents/PopupModals/VerifyOTPModal";

const EnrollRegisterForm = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const batchData = location.state || {};

  const [formData, setFormData] = useState({
    student_name: "",
    gender: "",
    date_of_birth: null,
    age: "", 
    experience: "", 
    mobile_no: "",
    email: "",
    how_did_you_find_us: "",
    address: "",
    parental_number: "",
    batch_id: batchData.batchId || "",
    branch_id: batchData.branchId || "",
    payment_status: "Pending",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpType, setOtpType] = useState(null);
  const [verified, setVerified] = useState({ mobile: false, email: false });

  const findUsOptions = [
    "Google Search/Maps",
    "Instagram",
    "Whatsapp",
    "Facebook",
    "Our Website/Blog",
  ];

  const experienceOptions = ["Beginner", "Intermediate", "Advanced"];

  // Helper to calculate age from DOB
  const calculateAge = (dob) => {
    if (!dob) return "";
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    // Adjust if birthday hasn't happened yet this year
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 0 ? age : 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "mobile_no" || name === "parental_number") {
      const numericValue = value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, [name]: numericValue }));

      if (name === "mobile_no") {
        if (numericValue.length > 0 && numericValue.length !== 10) {
          setErrors((prev) => ({
            ...prev,
            mobile_no: "Mobile number must be exactly 10 digits",
          }));
        } else {
          setErrors((prev) => ({ ...prev, mobile_no: "" }));
        }
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    if (name === "email" && value.trim() && !/\S+@\S+\.\S+/.test(value)) {
      setErrors((prev) => ({ ...prev, email: "Invalid email format" }));
    }
  };

  const handleDateChange = (date) => {
    const calculatedAge = calculateAge(date);
    setFormData((prev) => ({ 
        ...prev, 
        date_of_birth: date,
        age: calculatedAge // Pre-fill age
    }));

    if (errors.date_of_birth) setErrors((prev) => ({ ...prev, date_of_birth: "" }));
    if (errors.age) setErrors((prev) => ({ ...prev, age: "" }));
  };

  const handleOtpVerify = () => {
    if (otpType === "mobile number") {
      setVerified((prev) => ({ ...prev, mobile: true }));
      toast.success("Mobile number verified!");
    } else {
      setVerified((prev) => ({ ...prev, email: true }));
      toast.success("Email verified!");
    }
    setShowOtpModal(false);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.student_name.trim()) newErrors.student_name = "Name is required";
    if (!formData.gender) newErrors.gender = "Gender is required";
    if (!formData.date_of_birth) newErrors.date_of_birth = "Date of Birth is required";
    if (formData.age === "" || formData.age === null) newErrors.age = "Age is required";
    if (!formData.experience) newErrors.experience = "Experience level is required";
    
    if (!formData.mobile_no.trim() || formData.mobile_no.replace(/\D/g, "").length !== 10) {
      newErrors.mobile_no = "Valid 10-digit mobile number is required";
    }
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Valid email is required";
    }
    if (!formData.batch_id) newErrors.batch = "Batch information is missing";
    if (!formData.branch_id) newErrors.branch = "Branch information is missing";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please correct the errors in the form");
      return;
    }

    setIsSubmitting(true);

    const formattedDate = formData.date_of_birth
      ? formData.date_of_birth.toISOString().split("T")[0]
      : null;

    const apiData = {
      student_name: formData.student_name.trim(),
      gender: formData.gender,
      date_of_birth: formattedDate,
      age: formData.age,
      experience: formData.experience,
      mobile_no: formData.mobile_no.replace(/\D/g, ""),
      email: formData.email.trim(),
      batch_id: Number(formData.batch_id),
      branch_id: formData.branch_id ? Number(formData.branch_id) : null,
      payment_status: formData.payment_status,
      parental_number: formData.parental_number?.trim() || "",
      address: formData.address?.trim() || "",
      how_did_you_find_us: formData.how_did_you_find_us || "",
    };

    try {
      await PostAPI(
        {
          url: "/website/students",
          data: apiData,
          headers: { "Content-Type": "application/json" },
        },
        (response) => {
          if (response?.success === true) {
            const studentId = response.id || response.data?.id || response.data?.student_id;
            if (studentId) {
              toast.success("Registration successful!", { autoClose: 2500 });
              setTimeout(() => {
                navigate("/payment", { state: { studentId } });
              }, 2400);
            } else {
              toast.warning("Student registered, but ID not found.");
            }
          } else {
            toast.error(response.message || "Registration failed");
          }
        }
      );
    } catch (err) {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!batchData.batchId) {
    return (
      <section className="erf-wrapper">
        <div className="erf-container">
          <h2 className="erf-title">Error</h2>
          <p>No batch selected. Please select a batch first.</p>
          <button className="erf-submit-btn" onClick={() => navigate("/choose-your-batch")}>
            Go to Batches
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="erf-wrapper">
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      <div className="erf-container">
        <h2 className="erf-title">Register & Enroll</h2>
        <p className="erf-subtitle">
          Enrolling in a batch is quick and easy. <br />
          Choose your preferred schedule and start learning with expert instructors.
        </p>

        <div className="erf-form-card">
          <form onSubmit={handleSubmit} noValidate>
            
            {/* Row 1: Name + Gender */}
            <div className="erf-grid two-cols form-row-group">
              <div className="erf-field">
                <label>Name<span>*</span></label>
                <input
                  type="text"
                  name="student_name"
                  placeholder="Full Name"
                  value={formData.student_name}
                  onChange={handleChange}
                  className={errors.student_name ? "input-error" : ""}
                />
                {errors.student_name && <p className="erf-error">{errors.student_name}</p>}
              </div>

              <div className="erf-field">
                <label>Gender<span>*</span></label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={errors.gender ? "input-error" : ""}
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors.gender && <p className="erf-error">{errors.gender}</p>}
              </div>
            </div>

            {/* Row 2: DOB + Age + Experience */}
            <div className="erf-grid three-cols form-row-group">
              <div className="erf-field">
                <label>Date of Birth<span>*</span></label>
                <DatePicker
                  selected={formData.date_of_birth}
                  onChange={handleDateChange}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                  maxDate={new Date(new Date().setFullYear(new Date().getFullYear() - 4))}
                  className={`custom-datepicker ${errors.date_of_birth ? "input-error" : ""}`}
                />
                {errors.date_of_birth && <p className="erf-error">{errors.date_of_birth}</p>}
              </div>

              <div className="erf-field">
                <label>Age<span>*</span></label>
                <input
                  type="number"
                  name="age"
                  placeholder="Age"
                  value={formData.age}
                  onChange={handleChange}
                  readOnly // Keep it readOnly as it's auto-filled from DOB
                  className={errors.age ? "input-error" : ""}
                  style={{ backgroundColor: "#f9f9f9" }}
                />
                {errors.age && <p className="erf-error">{errors.age}</p>}
              </div>

              <div className="erf-field">
                <label>Experience<span>*</span></label>
                <select
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  className={errors.experience ? "input-error" : ""}
                >
                  <option value="">Select Level</option>
                  {experienceOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                {errors.experience && <p className="erf-error">{errors.experience}</p>}
              </div>
            </div>

            {/* Row 3: Mobile + Email */}
            <div className="erf-grid two-cols form-row-group">
              <div className="erf-field">
                <label>Contact Number<span>*</span></label>
                <div className="erf-input-group">
                  <input
                    type="text"
                    inputMode="numeric"
                    name="mobile_no"
                    placeholder="Contact number"
                    value={formData.mobile_no}
                    onChange={handleChange}
                    maxLength={10}
                    className={errors.mobile_no ? "input-error" : ""}
                  />
                </div>
                {errors.mobile_no && <p className="erf-error">{errors.mobile_no}</p>}
              </div>

              <div className="erf-field">
                <label>Email ID<span>*</span></label>
                <div className="erf-input-group">
                  <input
                    type="email"
                    name="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email ? "input-error" : ""}
                  />
                </div>
                {errors.email && <p className="erf-error">{errors.email}</p>}
              </div>
            </div>

            {/* Row 4: Address + Parental Number + Find Us */}
            <div className="erf-grid three-cols form-row-group">
              <div className="erf-field">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  placeholder="House, Street, Area"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>

              <div className="erf-field">
                <label>Parental Number</label>
                <input
                  type="text"
                  inputMode="numeric"
                  name="parental_number"
                  placeholder="Parental number"
                  value={formData.parental_number}
                  onChange={handleChange}
                  maxLength={10}
                />
              </div>

              <div className="erf-field">
                <label>How did you find us?</label>
                <select
                  name="how_did_you_find_us"
                  value={formData.how_did_you_find_us}
                  onChange={handleChange}
                >
                  <option value="">Select an option</option>
                  {findUsOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 5: Branch + Batch Info */}
            <div className="erf-grid two-cols batch-info-row form-row-group">
              <div className="erf-field">
                <label>Branch<span>*</span></label>
                <div className="erf-batch-box">
                  <div>{batchData.branchName || "—"}</div>
                </div>
              </div>

              <div className="erf-field">
                <label>Selected Batch<span>*</span></label>
                <div className="erf-batch-box">
                  <div><strong>{batchData.batchName || "Batch"}</strong></div>
                  <div className="erf-batch-price">
                    ₹{Number(batchData.batchFees || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            <div className="erf-submit-wrapper">
              <button type="submit" className="erf-submit-btn" disabled={isSubmitting}>
                <span>{isSubmitting ? "Registering..." : "Register and Enroll"}</span>
                {!isSubmitting && <img src={ArrowIcon} alt="→" className="erf-btn-icon-img" />}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <VerifyOtpModal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        onVerify={handleOtpVerify}
        type={otpType}
      />
    </section>
  );
};

export default EnrollRegisterForm;