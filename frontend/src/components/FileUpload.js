import React from "react";

const FileUpload = ({ label, onFileChange, onUpload, disabled }) => {
  return (
    <div className="upload-section">
      <label className="upload-label">{label}</label>
      <input type="file" accept="application/pdf" onChange={onFileChange} />
      <button onClick={onUpload} disabled={disabled}>
        Upload PDF
      </button>
    </div>
  );
};

export default FileUpload;
