"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LabReportsPage() {
  const router = useRouter();

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch test requests from backend
  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/lab/test-requests");
      const data = await res.json();
      setPatients(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching test requests:", error);
      setLoading(false);
    }
  };

  // 🔹 Handle result change
  const handleResultChange = (index, value) => {
    const updated = { ...selectedPatient };
    updated.tests[index].result = value;
    setSelectedPatient(updated);
  };

  // 🔹 Save results to backend DB
  const saveReport = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/lab/save-results", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedPatient),
      });

      const data = await res.json();

      alert("Report saved successfully");

      // refresh list
      fetchPatients();
      setSelectedPatient(null);
    } catch (error) {
      console.error("Error saving report:", error);
    }
  };

  // 🔹 Go to upload report page
  const goToUploadReports = (patientId) => {
    router.push(`/Laboratory/upload-reports?patientId=${patientId}`);
  };

  if (loading) return <p className="p-6">Loading test requests...</p>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Laboratory – Reports</h1>

      <div className="bg-white shadow rounded-xl">
        <table className="w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-3 border">Patient ID</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Tests</th>
              <th className="p-3 border">Status</th>
              <th className="p-3 border">Actions</th>
            </tr>
          </thead>

          <tbody>
            {patients.map((patient) => (
              <tr key={patient._id}>
                <td className="p-3 border">{patient.patientId}</td>
                <td className="p-3 border">{patient.name}</td>
                <td className="p-3 border">
                  {patient.tests.map((t) => t.name).join(", ")}
                </td>
                <td className="p-3 border">{patient.status}</td>

                <td className="p-3 border text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => setSelectedPatient(patient)}
                      className={`px-4 py-2 rounded-lg text-white
                        ${
                          patient.status === "completed"
                            ? "bg-green-600"
                            : "bg-blue-600"
                        }`}
                    >
                      {patient.status === "completed"
                        ? "View Results"
                        : "Input Results"}
                    </button>

                    <button
                      onClick={() => goToUploadReports(patient._id)}
                      className="px-4 py-2 rounded-lg bg-purple-600 text-white"
                    >
                      Upload Report
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔹 Result Input Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white w-[500px] p-6 rounded-xl shadow-xl">
            <h2 className="text-xl font-semibold mb-4">
              {selectedPatient.status === "completed"
                ? "View Report"
                : "Enter Report Results"}
            </h2>

            <div className="mb-4 text-sm">
              <p><b>Patient ID:</b> {selectedPatient.patientId}</p>
              <p><b>Name:</b> {selectedPatient.name}</p>
              <p><b>Age:</b> {selectedPatient.age}</p>
              <p><b>Gender:</b> {selectedPatient.gender}</p>
            </div>

            <div className="space-y-3">
              {selectedPatient.tests.map((test, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <span className="w-1/2">{test.name}</span>
                  <input
                    className="w-1/2 border p-2 rounded-lg"
                    value={test.result || ""}
                    disabled={selectedPatient.status === "completed"}
                    placeholder="Enter Result"
                    onChange={(e) =>
                      handleResultChange(index, e.target.value)
                    }
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelectedPatient(null)}
                className="px-4 py-2 border rounded-lg"
              >
                Close
              </button>

              {selectedPatient.status !== "completed" && (
                <button
                  onClick={saveReport}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg"
                >
                  Save Results
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
