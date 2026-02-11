"use client";

import { useState } from "react";
import jsPDF from "jspdf";
import axios from "axios";

export default function UploadReport() {
  const [patientEmail, setPatientEmail] = useState("");
  const [recipient, setRecipient] = useState({
    doctor: false,
    patient: false,
  });
  const [reportData, setReportData] = useState(null);

  // 🔹 STEP 1 — Fetch patient + test data from backend
  const fetchPatientReport = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/lab/test-request/${patientEmail}`
      );

      setReportData(res.data);
    } catch (err) {
      alert("Patient test data not found");
      console.error(err);
    }
  };

  // 🔹 STEP 2 — Generate PDF from real DB data
  const generatePDF = () => {
    if (!reportData) return alert("Fetch patient report first");

    const doc = new jsPDF();
    let y = 20;

    doc.setFontSize(16);
    doc.text("Hospital Laboratory Report", 20, y);
    y += 10;

    doc.setFontSize(11);
    doc.text(`Patient Email: ${reportData.patientEmail}`, 20, y);
    y += 6;
    doc.text(`Name: ${reportData.patientName}`, 20, y);
    y += 6;
    doc.text(`Age: ${reportData.age}`, 20, y);
    y += 6;
    doc.text(`Gender: ${reportData.gender}`, 20, y);
    y += 6;
    doc.text(`Doctor: ${reportData.doctorName}`, 20, y);
    y += 10;

    doc.text("Test Results:", 20, y);
    y += 8;

    reportData.tests.forEach((test) => {
      doc.text(`${test.name}: ${test.result}`, 25, y);
      y += 6;
    });

    doc.save(`Lab_Report_${reportData.patientEmail}.pdf`);
  };

  // 🔹 STEP 3 — Upload report + auto notify doctor
  const uploadReport = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/lab/upload-report",
        reportData
      );

      alert("Report uploaded & doctor notified");
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  // 🔹 STEP 4 — Send report manually to doctor/patient
  const sendReport = async () => {
    try {
      await axios.post("http://localhost:5000/api/lab/send-notification", {
        patientId: reportData.patientId,
        doctorId: reportData.doctorId,
        message: "Lab report is ready",
        type: "REPORT_READY",
        sendToDoctor: recipient.doctor,
        sendToPatient: recipient.patient,
      });

      alert("Notification sent successfully");
    } catch (err) {
      console.error(err);
      alert("Notification failed");
    }
  };

  return (
    <div className="bg-white p-6 shadow rounded-xl max-w-xl">
      <h2 className="text-xl font-semibold mb-4">
        Generate & Send Lab Report
      </h2>

      <input
        className="w-full p-3 border rounded-lg mb-3"
        placeholder="Enter Patient Email"
        value={patientEmail}
        onChange={(e) => setPatientEmail(e.target.value)}
      />

      <button
        onClick={fetchPatientReport}
        className="w-full bg-blue-600 text-white p-3 rounded-lg mb-4"
      >
        Fetch Patient Tests
      </button>

      {reportData && (
        <>
          <div className="border rounded-lg p-4 mb-4">
            <p className="font-semibold mb-2">Send Report To:</p>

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

          <button
            onClick={generatePDF}
            className="w-full bg-green-600 text-white p-3 rounded-lg mb-3"
          >
            Generate PDF
          </button>

          <button
            onClick={uploadReport}
            className="w-full bg-orange-600 text-white p-3 rounded-lg mb-3"
          >
            Upload Report (Auto notify doctor)
          </button>

          <button
            onClick={sendReport}
            className="w-full bg-purple-600 text-white p-3 rounded-lg"
          >
            Send Notification
          </button>
        </>
      )}
    </div>
  );
}
