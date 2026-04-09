import React, { useState } from "react";
import "../../assets/css/ContactForm.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { PostAPI } from "../../apiServices/ApiServices";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    location: "",
    reason: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const locations = [
    "Chennai",
    "Bangalore",
    "Hyderabad",
    "Mumbai",
    "Delhi",
    "Other",
  ];

  const validateForm = () => {
    const newErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    // Mobile validation
    const mobileRegex = /^[0-9]{10}$/;
    if (!formData.mobile.trim()) {
      newErrors.mobile = "Mobile number is required";
    } else if (!mobileRegex.test(formData.mobile.replace(/\D/g, ""))) {
      newErrors.mobile = "Enter a valid 10-digit mobile number";
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email ID is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    // Location validation
    if (!formData.location) {
      newErrors.location = "Please select your location";
    }

    // Reason validation
    if (!formData.reason.trim()) {
      newErrors.reason = "Please enter a reason for contacting us";
    } else if (formData.reason.trim().length < 10) {
      newErrors.reason = "Reason must be at least 10 characters";
    } else {
      const wordCount = formData.reason.trim().split(/\s+/).length;
      if (wordCount > 150) {
        newErrors.reason = "Reason cannot exceed 150 words";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Mobile number - only allow digits and limit to 10
    if (name === "mobile") {
      const numericValue = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: numericValue }));

      // Clear mobile error while typing
      if (errors.mobile) {
        setErrors((prev) => ({ ...prev, mobile: "" }));
      }
      return;
    }

    if (name === "reason") {
      const words = value.trim().split(/\s+/);

      if (words.length > 150) {
        return;
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error for this field while typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    // Real-time email validation
    if (name === "email" && value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        setErrors((prev) => ({ ...prev, email: "Invalid email format" }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please correct the errors in the form");
      return;
    }

    setIsSubmitting(true);

    const submissionData = {
      name: formData.name.trim(),
      mobile: formData.mobile.replace(/\D/g, ""),
      email: formData.email.trim(),
      location: formData.location,
      reason: formData.reason.trim(),
    };

    try {
      PostAPI(
        {
          url: "/website/contact",
          data: submissionData,
          headers: { "Content-Type": "application/json" },
        },
        (response) => {
          if (response?.success) {
            toast.success("Message sent successfully! We'll contact you soon.");

            setFormData({
              name: "",
              mobile: "",
              email: "",
              location: "",
              reason: "",
            });
          } else {
            toast.error(response?.message || "Failed to send message");
          }

          setIsSubmitting(false);
        },
      );
    } catch (err) {
      console.error(err);
      toast.error("Network error. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <section className="cfm-wrapper">
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      <div className="cfm-container">
        {/* Header */}
        <div className="cfm-header">
          <h2 className="cfm-title">Contact Us</h2>
          <p className="cfm-subtitle">
            Have questions or need support? Our team is here to help you every
            step of the way. <br />
            Reach out to us and we'll get back to you as soon as possible.
          </p>
        </div>

        {/* Form Card */}
        <div className="cfm-card">
          <form className="cfm-form" onSubmit={handleSubmit} noValidate>
            <div className="cfm-row">
              <div className="cfm-field">
                <label>
                  Name<span className="required-star">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter Your Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  className={errors.name ? "input-error" : ""}
                />
                {errors.name && (
                  <span className="cfm-error-message">{errors.name}</span>
                )}
              </div>

              <div className="cfm-field">
                <label>
                  Mobile Number<span className="required-star">*</span>
                </label>
                <div className="cfm-mobile-wrap">
                  <span className="cfm-country-code">+91</span>
                  <input
                    type="text"
                    name="mobile"
                    placeholder="Enter Your Mobile Number"
                    value={formData.mobile}
                    onChange={handleChange}
                    maxLength={10}
                    className={errors.mobile ? "input-error" : ""}
                  />
                </div>
                {errors.mobile && (
                  <span className="cfm-error-message">{errors.mobile}</span>
                )}
              </div>
            </div>

            <div className="cfm-row">
              <div className="cfm-field">
                <label>
                  Email ID<span className="required-star">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter Your Email ID"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? "input-error" : ""}
                />
                {errors.email && (
                  <span className="cfm-error-message">{errors.email}</span>
                )}
              </div>

              <div className="cfm-field">
                <label>
                  Location<span className="required-star">*</span>
                </label>

                {/* 
  <select
    name="location"
    value={formData.location}
    onChange={handleChange}
    className={errors.location ? "input-error" : ""}
  >
    <option value="">Select Your Location</option>
    {locations.map((loc) => (
      <option key={loc} value={loc.toLowerCase()}>
        {loc}
      </option>
    ))}
  </select>
  */}

                <input
                  type="text"
                  name="location"
                  placeholder="Enter Your Location"
                  value={formData.location}
                  onChange={handleChange}
                  className={errors.location ? "input-error" : ""}
                />

                {errors.location && (
                  <span className="cfm-error-message">{errors.location}</span>
                )}
              </div>
            </div>

            <div className="cfm-row">
              <div className="cfm-field cfm-field-full">
                <label>
                  Reason<span className="required-star">*</span>
                </label>
                <textarea
                  name="reason"
                  rows="4"
                  placeholder="Enter the reason for contacting Sherif Moves"
                  value={formData.reason}
                  onChange={handleChange}
                  className={errors.reason ? "input-error" : ""}
                />

                <div className="word-counter">
                  {formData.reason.trim() === ""
                    ? "0"
                    : formData.reason.trim().split(/\s+/).length}{" "}
                  / 150 words
                </div>
                {errors.reason && (
                  <span className="cfm-error-message">{errors.reason}</span>
                )}
              </div>
            </div>

            <div className="cfm-actions">
              <button type="submit" className="cfm-btn" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Submit"}
                {!isSubmitting && (
                  <img src={ArrowIcon} alt="arrow" className="cfm-btn-icon" />
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
