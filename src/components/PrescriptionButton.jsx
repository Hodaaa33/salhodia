import React from "react";
import { CircleCheck, FileText, X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";

// ============================================================
// Floating prescription button — bottom-right while scrolling.
//   No prescription yet → "Get your medicine by prescription":
//                          choose a photo/PDF, then the
//                          "My prescription" panel opens
//   Prescription added  → "Prescription added ✓": opens the panel
// ============================================================
export default function PrescriptionButton() {
  const { prescription, setPrescription, pickPrescription, showToast, setRxPanelOpen } = useStore();

  return (
    <div className="prescription-upload-slot prescription-floating">
      {prescription ? (
        <button
          type="button"
          className="prescription-btn added"
          title="See your prescription and the medicines that need it"
          onClick={() => setRxPanelOpen(true)}
        >
          <CircleCheck size={18} />
          <span className="prescription-label">Prescription added</span>
        </button>
      ) : (
        <button
          type="button"
          className="prescription-btn"
          title="Upload your prescription (ordonnance) — photo or PDF"
          onClick={() => pickPrescription(() => setRxPanelOpen(true))}
        >
          <FileText size={18} />
          <span className="prescription-label">Get your medicine by prescription</span>
        </button>
      )}

      {prescription && (
        <button
          type="button"
          className="prescription-clear"
          aria-label="Remove prescription"
          onClick={() => {
            const file = prescription;
            setPrescription(null);
            showToast("Prescription removed", { label: "Undo", onClick: () => setPrescription(file) });
          }}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
