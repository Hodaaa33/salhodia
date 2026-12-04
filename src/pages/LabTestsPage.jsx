import React, { useRef, useState } from "react";
import { ChevronRight, CircleAlert, FileText, FlaskConical, Lock, Upload, X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { CategoriesBox } from "../components/SideSection.jsx";

const MAX_MB = 10;

// ============================================================
// LAB TESTS page — a benefit for members only:
//   not signed in → explains the benefit + Sign in / Register
//   signed in     → upload a lab test PDF (PDF only, max 10 MB)
// ============================================================
export default function LabTestsPage() {
  const { member, setAuthOpen } = useStore();
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  // Rule 1 — clarity: only PDFs, at most 10 MB, said before it fails
  const choose = (picked) => {
    if (!picked) return;
    const isPdf = picked.type === "application/pdf" || /\.pdf$/i.test(picked.name);
    if (!isPdf) return setFileError("Only PDF files can be uploaded. Please choose the PDF your lab sent you.");
    if (picked.size > MAX_MB * 1024 * 1024) return setFileError(`This PDF is bigger than ${MAX_MB} MB.`);
    setFileError("");
    setFile(picked);
  };

  return (
    <section className="listing-page lab-page">
      {/* ---- Title banner (same style as the other pages) ---- */}
      <div className="page-hero cat-lab-tests">
        <div className="container page-hero-inner">
          <div className="page-hero-text">
            <nav className="breadcrumb" aria-label="You are here">
              <a href="#/">Home</a>
              <ChevronRight size={14} />
              <span aria-current="page">Lab Tests</span>
            </nav>
            <h1>Lab Tests</h1>
            <p>Upload your lab test results as a PDF.</p>
          </div>
          <span className="page-hero-icon" aria-hidden="true">
            <FlaskConical size={64} strokeWidth={1.5} />
          </span>
        </div>
      </div>

      {/* Categories on the left, like every other shop page (rule 2 — consistency) */}
      <div className="container listing-layout lab-layout">
        <aside className="listing-sidebar">
          <CategoriesBox route={{ page: "category", id: "lab-tests" }} />
        </aside>

      <div className="lab-wrap">
        {!member ? (
          /* ---- not signed in ---- */
          <div className="lab-card lab-locked">
            <span className="lab-lock" aria-hidden="true">
              <Lock size={26} />
            </span>
            <h2>A free benefit for Salhodia members</h2>
            <p>Sign in or create a free account to upload your lab test results.</p>
            <button type="button" className="btn-primary inline" onClick={() => setAuthOpen(true)}>
              Sign in / Register
            </button>
          </div>
        ) : (
          /* ---- upload ---- */
          <div className="lab-card">
            <h2>Upload your lab test</h2>
            <p className="lab-muted">PDF only · up to {MAX_MB} MB</p>

            {!file ? (
              <div
                className={`lab-drop ${dragOver ? "over" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  choose(e.dataTransfer.files?.[0]);
                }}
              >
                <Upload size={30} aria-hidden="true" />
                <strong>Drag your PDF here</strong>
                <span>or</span>
                <button type="button" className="btn-primary inline" onClick={() => inputRef.current?.click()}>
                  <FileText size={16} /> Choose PDF
                </button>
              </div>
            ) : (
              <div className="lab-file">
                <span className="rx-file-icon" aria-hidden="true">
                  <FileText size={22} />
                </span>
                <div className="rx-file-info">
                  <strong>{file.name}</strong>
                  <span>{(file.size / 1024 / 1024).toFixed(1)} MB · PDF</span>
                </div>
                <button type="button" className="link-btn danger" onClick={() => setFile(null)} aria-label="Remove file">
                  <X size={16} /> Remove
                </button>
              </div>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              hidden
              onChange={(e) => {
                choose(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            {fileError && (
              <p className="field-error lab-error" role="alert">
                <CircleAlert size={14} /> {fileError}
              </p>
            )}
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
