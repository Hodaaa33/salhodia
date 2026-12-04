import React, { useEffect, useState } from "react";
import { CircleCheck, ClipboardPaste, Download, MessageCircle, Share2 } from "lucide-react";
import { site } from "../data/site.js";
import {
  canShareFile,
  copyPhoto,
  downloadFile,
  isPhoto,
  orderMessage,
  sharePrescription,
  whatsAppLink,
} from "../utils/whatsappOrder.js";

// ============================================================
// "Thank you" screen after "Place order".
// Last step: send the order to the pharmacist on WhatsApp.
//   Step 1 — open WhatsApp with the whole order written in
//   Step 2 — (only if a medicine needs a prescription) send the photo
// Rule 3 — feedback: each step gets a green tick once done.
// WhatsApp opens BY ITSELF right after "Place order" (once per order —
// this list remembers which orders were already opened).
// ============================================================
const openedOrders = new Set();

export default function OrderSent({ order, prescriptionFile, onClose }) {
  const [opened, setOpened] = useState(false);
  const [blocked, setBlocked] = useState(false); // the browser stopped WhatsApp from opening by itself
  const [photoState, setPhotoState] = useState("idle"); // idle | copied | shared | downloaded
  const [pasteWorks, setPasteWorks] = useState(true); // false → this browser can't copy pictures: download instead

  const needsRx = Boolean(prescriptionFile) && order.items.some((i) => i.requiresPrescription);
  const phone = needsRx && canShareFile(prescriptionFile); // phone: use the "Share" menu
  const pastable = needsRx && !phone && isPhoto(prescriptionFile) && pasteWorks; // computer + photo: copy & paste

  const openChat = () => {
    // On a computer, copy the photo at the same moment, so it's ready to paste in the chat
    const copying = pastable ? copyPhoto(prescriptionFile) : null;
    const tab = window.open(whatsAppLink(orderMessage(order)), "_blank");
    if (tab) {
      tab.opener = null; // (safety: WhatsApp's page can't control our website)
      setOpened(true);
      setBlocked(false);
    } else {
      setBlocked(true); // pop-up blocked → the customer taps the button instead
    }
    copying?.then(copied);
  };

  // Open WhatsApp automatically as soon as the order is placed
  useEffect(() => {
    if (openedOrders.has(order.id)) return;
    openedOrders.add(order.id);
    openChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.id]);

  const copied = (ok) => (ok ? setPhotoState("copied") : setPasteWorks(false));

  const sendPhoto = async () => {
    if (phone) {
      try {
        await sharePrescription(prescriptionFile, order.id);
        setPhotoState("shared");
      } catch {
        /* the customer closed the Share menu — nothing to do */
      }
    } else if (pastable) {
      copied(await copyPhoto(prescriptionFile));
    } else {
      downloadFile(prescriptionFile);
      setPhotoState("downloaded");
    }
  };

  return (
    <div className="drawer-body done-box order-sent">
      <CircleCheck size={52} className="done-icon" />
      <h4>Order {order.id} received</h4>
      <p>
        <strong>Last step:</strong> send it to our pharmacist on WhatsApp ({site.pharmacistWhatsAppShown}) so they
        can prepare it. They will call you on <strong>{order.customer.phone}</strong> before delivery.
      </p>

      <ol className="wa-steps">
        {/* ---- Step 1: the order ---- */}
        <li className={opened ? "done" : ""}>
          <span className="wa-step-num">{opened ? <CircleCheck size={18} /> : 1}</span>
          <div>
            <strong>Send your order</strong>
            <small>
              {opened
                ? "WhatsApp opened with your order written in. Press Send there."
                : blocked
                  ? "Your browser stopped WhatsApp from opening by itself. Tap the button to open it."
                  : "Opens WhatsApp with all your order details already written."}
            </small>
            <button type="button" className="btn-whatsapp" onClick={openChat}>
              <MessageCircle size={18} /> {opened ? "Open WhatsApp again" : "Send order on WhatsApp"}
            </button>
          </div>
        </li>

        {/* ---- Step 2: the prescription (only when needed) ---- */}
        {needsRx && (
          <li className={["copied", "shared", "downloaded"].includes(photoState) ? "done" : ""}>
            <span className="wa-step-num">
              {["copied", "shared", "downloaded"].includes(photoState) ? <CircleCheck size={18} /> : 2}
            </span>
            <div>
              <strong>Send your prescription</strong>
              <small>
                {phone && (photoState === "shared"
                  ? "Done. Make sure you picked the Salhodia pharmacist chat."
                  : "Tap below, choose WhatsApp, then the Salhodia pharmacist chat.")}
                {pastable && (photoState === "copied"
                  ? "Your prescription photo is copied. In the WhatsApp chat, press Ctrl + V, then Send."
                  : "After step 1, the photo is copied for you to paste in the chat (Ctrl + V).")}
                {!phone && !pastable && (photoState === "downloaded"
                  ? "Saved in your Downloads. Drag it into the WhatsApp chat, then Send."
                  : "Download your prescription, then drag it into the WhatsApp chat.")}
              </small>
              <button type="button" className="btn-ghost" onClick={sendPhoto}>
                {phone ? (
                  <>
                    <Share2 size={16} /> Send prescription photo
                  </>
                ) : pastable ? (
                  <>
                    <ClipboardPaste size={16} /> {photoState === "copied" ? "Copy photo again" : "Copy photo"}
                  </>
                ) : (
                  <>
                    <Download size={16} /> Download prescription
                  </>
                )}
              </button>
            </div>
          </li>
        )}
      </ol>

      <button type="button" className="link-btn" onClick={onClose}>
        Continue shopping
      </button>
    </div>
  );
}
