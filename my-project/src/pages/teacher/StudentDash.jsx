import React, { useEffect, useState } from "react";
import {
  UserGroupIcon,
  ClipboardDocumentListIcon,
  PlusIcon,
  ArrowRightOnRectangleIcon,
  TrashIcon,
  ChartBarIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import api from "../../services/api";

const emptyForm = {
  first_name: "",
  last_name: "",
  roll_number: "",
  admission_number: "",
  email: "",
  phone: "",
  emergency_contact: "",
  gender: "",
  date_of_birth: "",
  blood_group: "",
  class_name: "",
  section: "",
  admission_date: "",
  father_name: "",
  mother_name: "",
  parent_phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  nationality: "",
  attendance: "",
  status: "active",
};

const StudentDashboard = () => {
  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editItem, setEditItem] = useState(null);

  const fetchStudents = async () => {
    try {
      const res = await api.get("/teacher/students");
      setStudents(res.data);
    } catch (err) {
      console.error("Failed to fetch students", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditItem(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await api.put(`/teacher/students/${editItem.id}`, form);
      } else {
        const res = await api.post("/teacher/students", form);
        setStudents((prev) => [res.data, ...prev]);
      }
      fetchStudents();
      resetForm();
    } catch (err) {
      console.error("Failed to save student", err);
    }
  };

  const handleEdit = (student) => {
    setEditItem(student);
    setForm(student);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await api.delete(`/teacher/students/${id}`);
      setStudents((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const fields = Object.keys(emptyForm);

  return (
    <div className="min-h-screen bg-[#ede8f5] flex p-4 gap-6">

      {/* SIDEBAR */}
      <aside className="w-64 bg-white rounded-2xl p-6 flex flex-col justify-between shadow">
        <div>
          <div className="font-bold text-lg mb-8">🎓 TREMAD SCHOOLS</div>

          <ul className="space-y-2 text-sm text-gray-700">
            <SidebarItem icon={UserGroupIcon} label="Students" active />
            <Link to={"/teacher/assignments"}>
              <SidebarItem icon={ClipboardDocumentListIcon} label="Assignments" />
            </Link>
            
          </ul>
        </div>

        <Link to={"/"}>
          <button className="flex items-center gap-3 text-red-600 hover:bg-red-50 rounded-lg px-3 py-2">
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Logout
          </button>
        </Link>
      </aside>

      {/* MAIN */}
      <main className="flex-1 space-y-6">

        {/* HEADER */}
        <div className="bg-white rounded-2xl px-6 py-4 flex justify-between items-center shadow">
          <h2 className="text-xl font-semibold">Student Dashboard</h2>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-purple-500 text-white px-4 py-2 rounded-lg"
          >
            <PlusIcon className="w-4 h-4" />
            Add Student
          </button>
        </div>

        {/* STUDENTS */}
        <div className="bg-slate-50 p-6 rounded-2xl space-y-6 shadow">
          {loading ? (
            <p>Loading...</p>
          ) : students.length === 0 ? (
            <p>No students found</p>
          ) : (
            students.map((s) => (
              <div key={s.id} className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {s.first_name} {s.last_name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      Class {s.class_name}-{s.section} • Roll {s.roll_number}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <PencilSquareIcon
                      className="w-5 h-5 text-blue-600 cursor-pointer"
                      onClick={() => handleEdit(s)}
                    />
                    <TrashIcon
                      className="w-5 h-5 text-red-600 cursor-pointer"
                      onClick={() => handleDelete(s.id)}
                    />
                  </div>
                </div>

                {/* DETAILS */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                  {fields.map((field) => (
                    <Info
                      key={field}
                      label={field.replace(/_/g, " ").toUpperCase()}
                      value={s[field]}
                    />
                  ))}
                </div>

                <span
                  className={`inline-block mt-4 px-4 py-1 rounded-full text-xs ${
                    s.status === "active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {s.status?.toUpperCase()}
                </span>
              </div>
            ))
          )}
        </div>
      </main>

      {/* MODAL FORM */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
          <form
            onSubmit={handleSubmit}
            className="bg-white p-8 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-auto shadow-xl"
          >
            <h3 className="text-xl font-semibold mb-4">
              {editItem ? "Edit Student" : "Add Student"}
            </h3>

            <div className="grid grid-cols-2 gap-4">
              {fields.map((field) => (
                <div key={field}>
                  <label className="text-sm text-gray-600">
                    {field.replace(/_/g, " ").toUpperCase()}
                  </label>
                  <input
                    name={field}
                    value={form[field]}
                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                    type={
                      field.includes("date") ? "date" :
                      field.includes("email") ? "email" :
                      "text"
                    }
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button type="button" onClick={resetForm} className="bg-gray-200 px-4 py-2 rounded-lg">
                Cancel
              </button>
              <button type="submit" className="bg-purple-600 text-white px-5 py-2 rounded-lg">
                {editItem ? "Update" : "Submit"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const SidebarItem = ({ icon: Icon, label, active }) => (
  <li
    className={`flex items-center gap-3 px-3 py-2 rounded-lg ${
      active ? "bg-purple-500 text-white" : "hover:bg-purple-100"
    }`}
  >
    <Icon className="w-5 h-5" />
    {label}
  </li>
);

const Info = ({ label, value }) => (
  <div>
    <p className="text-gray-500">{label}</p>
    <p className="font-medium">{value || "—"}</p>
  </div>
);

export default StudentDashboard;
