"use client";
import { useEffect, useState } from "react";
import AddPatient from "./addpatient";

export default function TestRequestsTable() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  // 🔹 FETCH TEST REQUESTS FROM BACKEND
  const fetchTestRequests = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/lab/test-requests");
      const data = await res.json();
      setPatients(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching test requests:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestRequests();
  }, []);

  // 🔹 MARK TEST AS COMPLETED (UPDATE BACKEND)
  const markCompleted = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/lab/test-requests/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Completed" }),
      });

      // refresh list
      fetchTestRequests();
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  // 🔹 ADD NEW PATIENT TEST REQUEST
  const addNewPatient = async (patient) => {
    try {
      await fetch("http://localhost:5000/api/lab/test-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patient),
      });

      fetchTestRequests();
    } catch (err) {
      console.error("Error adding patient:", err);
    }
  };

  if (loading) return <p className="text-center mt-10">Loading test requests...</p>;

  return (
    <>
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Test Requests</h1>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-green-600 text-white px-5 py-2 rounded-lg"
        >
          + Add Patient
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {patients.map((p) => (
          <div
            key={p._id}
            onClick={() => setSelectedPatient(p)}
            className={`p-8 rounded-2xl shadow-lg cursor-pointer
              ${p.status === "Completed" ? "bg-green-100" : "bg-white"}`}
          >
            <h3 className="font-bold text-lg">{p.name}</h3>
            <p className="text-sm text-gray-600">
              {p.age} yrs • {p.gender}
            </p>
            <p className="text-xs text-gray-500 mt-1">{p.patientEmail}</p>
            <p className="text-xs text-gray-500">{p.dateTime}</p>

            <div className="flex justify-between items-center mt-4">
              <span
                className={`px-3 py-1 rounded-full text-sm
                ${p.status === "Completed"
                  ? "bg-green-200 text-green-800"
                  : "bg-yellow-100 text-yellow-800"}`}
              >
                {p.status}
              </span>

              {p.status === "Pending" && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    markCompleted(p._id);
                  }}
                  className="bg-blue-600 text-white px-4 py-1 rounded-lg text-sm"
                >
                  Mark Completed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 🔹 Patient Details Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
            <button
              onClick={() => setSelectedPatient(null)}
              className="float-right text-xl"
            >
              ×
            </button>

            <h2 className="text-xl font-bold mb-4">Patient Details</h2>
            <p><b>Patient Email:</b> {selectedPatient.patientEmail}</p>
            <p><b>Name:</b> {selectedPatient.name}</p>
            <p><b>Doctor:</b> {selectedPatient.doctorName}</p>
            <p><b>Sample:</b> {selectedPatient.sampleType}</p>

            <h3 className="font-semibold mt-4">Tests</h3>
            <ul className="list-disc pl-6">
              {selectedPatient.tests?.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 🔹 Add Patient Popup */}
      {showAdd && (
        <AddPatient
          onAdd={addNewPatient}
          onClose={() => setShowAdd(false)}
        />
      )}
    </>
  );
}
