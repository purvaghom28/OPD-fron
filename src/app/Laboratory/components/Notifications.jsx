"use client";

import { useState } from "react";
import axios from "axios";

export default function Notification() {
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [message, setMessage] = useState("");
  const [recipient, setRecipient] = useState({
    doctor: false,
    patient: false,
  });

  // 🔔 Send notification to backend
  const sendNotification = async () => {
    if (!patientId && !doctorId) {
      return alert("Enter patient or doctor ID");
    }

    if (!message) {
      return alert("Enter notification message");
    }

    try {
      await axios.post("http://localhost:5000/api/lab/send-notification", {
        patientId,
        doctorId,
        message,
        type: "GENERAL_NOTIFICATION",
        sendToDoctor: recipient.doctor,
        sendToPatient: recipient.patient,
      });

      alert("Notification sent successfully");

      // reset form
      setPatientId("");
      setDoctorId("");
      setMessage("");
      setRecipient({ doctor: false, patient: false });
    } catch (err) {
      console.error(err);
      alert("Failed to send notification");
    }
  };

  return (
    <div className="bg-white p-6 shadow rounded-xl max-w-xl">
      <h2 className="text-xl font-semibold mb-4">Send Notification</h2>

      {/* Patient ID */}
      <input
        className="w-full p-3 border rounded-lg mb-3"
        placeholder="Enter Patient ID / Email"
        value={patientId}
        onChange={(e) => setPatientId(e.target.value)}
      />

      {/* Doctor ID */}
      <input
        className="w-full p-3 border rounded-lg mb-3"
        placeholder="Enter Doctor ID"
        value={doctorId}
        onChange={(e) => setDoctorId(e.target.value)}
      />

      {/* Message */}
      <textarea
        className="w-full p-3 border rounded-lg mb-4"
        placeholder="Enter notification message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      {/* Recipients */}
      <div className="border rounded-lg p-4 mb-4">
        <p className="font-semibold mb-2">Send To:</p>

        <label className="flex gap-2 items-center mb-2">
          <input
            type="checkbox"
            checked={recipient.doctor}
            onChange={(e) =>
              setRecipient({ ...recipient, doctor: e.target.checked })
            }
          />
          Doctor
        </label>

        <label className="flex gap-2 items-center">
          <input
            type="checkbox"
            checked={recipient.patient}
            onChange={(e) =>
              setRecipient({ ...recipient, patient: e.target.checked })
            }
          />
          Patient
        </label>
      </div>

      {/* Send button */}
      <button
        onClick={sendNotification}
        className="w-full bg-purple-600 text-white p-3 rounded-lg"
      >
        Send Notification
      </button>
    </div>
  );
}
