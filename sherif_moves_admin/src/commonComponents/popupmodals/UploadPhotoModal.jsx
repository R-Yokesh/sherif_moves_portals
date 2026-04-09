import React, { useRef, useState } from "react";
import "../../assets/css/UploadPhotoModal.css";
import cloudIcon from "../../assets/images/CloudAddIcon.svg";
import closeIcon from "../../assets/images/CrossIcon.svg";
import tickIcon from "../../assets/images/CheckIcon.svg";

const UploadPhotoModal = ({ onClose, onFileSelect, accept = "image/*" }) => {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("idle");
  const [error, setError] = useState(null);

const handleFileChange = (e) => {
  if (e.target.files.length > 0) {
    const file = e.target.files[0];
    const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';

    let isValidType = false;

    // ── Handle common accept patterns ─────────────────────────────────────
    if (accept.includes('image/*') || accept === 'image/*') {
      isValidType = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(fileExtension);
    } else if (accept === '.pdf,application/pdf' || accept === 'application/pdf') {
      isValidType = fileExtension === 'pdf';
    } else {
      // Fallback: split by comma and check exact extensions
      const allowedExtensions = accept
        .split(',')
        .map(ext => ext.trim().replace(/^\./, '').toLowerCase())
        .filter(Boolean);

      isValidType = allowedExtensions.includes(fileExtension);
    }

    // Validate file size (5MB)
    const maxSize = 5 * 1024 * 1024;
    const isOversized = file.size > maxSize;

    if (!isValidType) {
      // Better error message depending on accept
      let allowedText = "JPEG, PNG";
      if (accept.includes('pdf')) allowedText = "PDF";
      setError(`Please upload only ${allowedText} files`);
      return;
    }

    if (isOversized) {
      setError("File size exceeds 5MB limit");
      return;
    }

    setError(null);
    setSelectedFile(file);
    simulateUpload();
  }
};

  const simulateUpload = () => {
    setUploadStatus("uploading");
    setTimeout(() => {
      setUploadStatus("completed");
    }, 2000);
  };

  const handleBrowseClick = () => {
    fileInputRef.current.click();
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadStatus("idle");
  };

  const handleSave = () => {
    if (selectedFile) {
      onFileSelect(selectedFile);
    }
    onClose();
  };

  const getUploadText = () => {
    if (accept === ".pdf,application/pdf") {
      return "PDF format only, up to 5MB";
    }
    return "JPEG or PNG format, up to 5MB";
  };

  return (
    <div className="upload-modal-overlay">
      <div className={`upload-modal ${selectedFile ? "expanded" : ""}`}>
        <img src={closeIcon} alt="Close" className="close-icon" onClick={onClose} />

        <div className="upload-left">
          <div className="upload-header">
            <h3>Upload Image</h3>
          </div>
          <p className="upload-subtext">
            {accept === ".pdf,application/pdf" 
              ? "Select and upload a PDF file" 
              : "Select and upload a JPG or PNG file"}
          </p>

          <div className="upload-box">
            <img src={cloudIcon} alt="Cloud Upload" className="upload-icon" />
            <p className="upload-text">Choose file</p>
            <p className="upload-info">{getUploadText()}</p>
            {error && <p className="upload-error" style={{ color :"red"}}>{error}</p>}
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              style={{ display: "none" }}
              ref={fileInputRef}
              id="file-input"
            />
            <button className="mupload-btn" onClick={handleBrowseClick}>
              Browse File
            </button>
          </div>
        </div>

        {selectedFile && (
          <div className="upload-right">
            <h4>Uploaded File</h4>
            <div className="files-list">
              <div className="file-details">
                <div className="file-info">
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </span>
                  {uploadStatus === "uploading" && (
                    <div className="upload-progress">
                      <div className="progress-bar"></div>
                      <span className="upload-status">Uploading...</span>
                    </div>
                  )}
                  {uploadStatus === "completed" && (
                    <div className="upload-status completed">
                      <img src={tickIcon} alt="Tick" className="tick-icon" />
                      <span>Completed</span>
                    </div>
                  )}
                </div>
                <img
                  src={closeIcon}
                  alt="Remove"
                  className="remove-icon"
                  onClick={handleRemoveFile}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="cancel-btn" onClick={onClose}>
                Cancel
              </button>
              <button
                className="save-btn"
                onClick={handleSave}
                disabled={uploadStatus === "uploading"}
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadPhotoModal;