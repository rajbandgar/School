import React, { useEffect, useState } from "react";
import {
  ClipboardDocumentListIcon,
  UserGroupIcon,
  ChartBarIcon,
  PlusIcon,
  TrashIcon,
  ArrowRightOnRectangleIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import api from "../../services/api";

const emptyForm = {
  title: "",
  subject: "",
  class_name: "",
  section: "",
  total_students: "",
  submitted: "",
  pending: "",
  assigned_date: "",
  due_date: "",
  description: "",
  attachment: "",
  status: "assigned",
};

const allowedStatus = ["assigned", "ongoing", "completed"];

const TeacherAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editItem, setEditItem] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await api.get("/teacher/assignments");
      setAssignments(res.data || []);
    } catch (err) {
      console.error("Fetch assignments error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const validate = () => {
    let e = {};

    ["title", "subject", "class_name", "section"].forEach((f) => {
      if (!form[f]?.trim()) e[f] = "Required";
    });

    ["total_students", "submitted", "pending"].forEach((f) => {
      if (form[f] === "" || form[f] === null) e[f] = "Required";
      else if (isNaN(form[f]) || Number(form[f]) < 0)
        e[f] = "Must be a non-negative number";
    });

    if (!form.assigned_date) e.assigned_date = "Required";
    if (!form.due_date) e.due_date = "Required";

    if (form.assigned_date && form.due_date && form.due_date < form.assigned_date) {
      e.due_date = "Due date cannot be before assigned date";
    }

    if (!allowedStatus.includes(form.status)) {
      e.status = "Invalid status";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditItem(null);
    setErrors({});
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const { id, ...payload } = form; // remove id before sending

    const cleanPayload = {
      ...payload,
      total_students: Number(form.total_students),
      submitted: Number(form.submitted),
      pending: Number(form.pending),
    };

    try {
      if (editItem) {
        await api.put(`/teacher/${editItem.id}`, cleanPayload);
      } else {
        await api.post(`/teacher/assignments`, cleanPayload);
      }
      fetchAssignments();
      resetForm();
    } catch (err) {
      console.error("Save assignment error:", err);
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setForm(item);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this assignment?")) return;
    try {
      await api.delete(`/teacher/assignments/${id}`);
      fetchAssignments();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const fields = Object.keys(emptyForm);

  return (
    <div className="min-h-screen bg-[#ede8f5] flex p-4 gap-6">

      {/* SIDEBAR */}
      <aside className="w-64 px-6 py-6 bg-white rounded-2xl flex flex-col justify-between shadow">
        <div>
          <div className="font-bold text-lg mb-8">🎓 TREMAD SCHOOLS</div>
          <ul className="space-y-2 text-sm text-gray-700">
            <Link to="/teacher/students">
              <SidebarItem icon={UserGroupIcon} label="Students" />
            </Link>
            <SidebarItem icon={ClipboardDocumentListIcon} label="Assignments" active />
            
          </ul>
        </div>

        <Link to={"/"}>
          <button className="flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg">
            <ArrowRightOnRectangleIcon className="w-5 h-5" /> Logout
          </button>
        </Link>
      </aside>

      {/* MAIN */}
      <main className="flex-1 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-2xl p-6 flex justify-between items-center shadow">
          <h2 className="text-xl font-semibold">Assignments</h2>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg">
            <PlusIcon className="w-4 h-4" /> Add Assignment
          </button>
        </div>

        {/* LIST */}
        <div className="space-y-4">
          {loading && <p>Loading...</p>}

          {assignments.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl p-6 shadow">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-lg">{a.title}</h3>
                  <p className="text-sm text-gray-500">
                    {a.subject} • Class {a.class_name}-{a.section}
                  </p>
                </div>

                <div className="flex gap-3">
                  <PencilSquareIcon className="w-5 h-5 text-blue-600 cursor-pointer" onClick={() => handleEdit(a)} />
                  <TrashIcon className="w-5 h-5 text-red-600 cursor-pointer" onClick={() => handleDelete(a.id)} />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                <Info label="Assigned" value={a.assigned_date} />
                <Info label="Due" value={a.due_date} />
                <Info label="Total" value={a.total_students} />
                <Info label="Submitted" value={a.submitted} />
                <Info label="Pending" value={a.pending} />
                <Info label="Status" value={a.status} />
              </div>

              {a.description && (
                <div className="mt-3 text-sm">
                  <p className="text-gray-500">Description</p>
                  <p>{a.description}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* MODAL FORM */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-auto shadow-xl">
            <h3 className="text-xl font-semibold mb-4">{editItem ? "Edit Assignment" : "Add Assignment"}</h3>

            <div className="grid grid-cols-2 gap-4">
              {fields.map((f) => (
                <div key={f}>
                  <label className="text-sm text-gray-600 block mb-1">
                    {f.replace(/_/g, " ").toUpperCase()}
                  </label>

                  <input
                    name={f}
                    value={form[f]}
                    onChange={handleChange}
                    type={
                      f.includes("date") ? "date" :
                      ["total_students", "submitted", "pending"].includes(f) ? "number" :
                      "text"
                    }
                    className={`border rounded-lg px-3 py-2 w-full ${errors[f] ? "border-red-500" : "border-gray-300"}`}
                  />

                  {errors[f] && <p className="text-xs text-red-600 mt-1">{errors[f]}</p>}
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
  <li className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer ${
    active ? "bg-purple-400 text-white" : "hover:bg-purple-100"
  }`}>
    <Icon className="w-5 h-5" /> {label}
  </li>
);

const Info = ({ label, value }) => (
  <div>
    <p className="text-gray-500">{label}</p>
    <p className="font-medium">{value || "—"}</p>
  </div>
);

export default TeacherAssignments;
