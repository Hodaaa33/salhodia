import React from "react";
import { FileText, X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";

// "Ordonnance" button — fixed at bottom-right while scrolling.
// The chosen file is attached to the next order.
export default function PrescriptionButton() {
  const { prescription, setPrescription, showToast } = useStore();

  const onPick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allows picking the same file again later
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast("File is too big (max 10 MB)");
      return;
    }
    setPrescription(file);
    showToast(`Prescription added: ${file.name}`);
  };

  return (
    <div className="prescription-upload-slot prescription-floating">
      <label className="prescription-btn" title="Upload your prescription (photo or PDF)">
        <FileText size={18} />
        <span className="prescription-label">{prescription ? prescription.name : "Ordonnance"}</span>
        <input type="file" accept="image/*,.pdf" onChange={onPick} hidden />
      </label>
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
