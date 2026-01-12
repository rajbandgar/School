import React, { useEffect, useState } from "react";
import {
  HomeIcon,
  BuildingOffice2Icon,
  ArrowRightOnRectangleIcon,
  BeakerIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import api from "../../services/api";

const emptyForm = {
  room_number: "",
  class_name: "",
  section: "",
  floor: "",
  building: "",
  capacity: "",
  current_students: "",
  class_teacher: "",
  assistant_teacher: "",
  board: "",
  medium: "",
  projector: "",
  smart_board: "",
  air_conditioned: "",
  benches: "",
  desks: "",
  windows: "",
  timetable: "",
  cleanliness_rating: "",
  last_inspection: "",
  emergency_exit: "",
  fire_extinguisher: "",
  status: "active",
};

const PrincipalClassrooms = () => {
  const [classrooms, setClassrooms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [editItem, setEditItem] = useState(null);

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const fetchClassrooms = async () => {
    try {
      const res = await api.get("/principal/classrooms");
      setClassrooms(res.data);
    } catch (err) {
      console.error("Fetch classrooms error", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditItem(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      capacity: Number(form.capacity),
      current_students: Number(form.current_students),
      benches: Number(form.benches),
      desks: Number(form.desks),
      windows: Number(form.windows),
    };

    try {
      if (editItem) {
        await api.put(`/principal/classrooms/${editItem.id}`, payload);
      } else {
        await api.post("/principal/classrooms", payload);
      }

      fetchClassrooms();
      resetForm();
    } catch (err) {
      console.error("Save classroom error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (classroom) => {
    setEditItem(classroom);
    setForm(classroom);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this classroom?")) return;
    try {
      await api.delete(`/principal/classrooms/${id}`);
      fetchClassrooms();
    } catch (err) {
      console.error("Delete classroom error", err);
    }
  };

  const fieldsToShow = [
    "room_number",
    "class_name",
    "section",
    "floor",
    "building",
    "capacity",
    "current_students",
    "class_teacher",
    "assistant_teacher",
    "board",
    "medium",
    "projector",
    "smart_board",
    "air_conditioned",
    "benches",
    "desks",
    "windows",
    "timetable",
    "cleanliness_rating",
    "last_inspection",
    "emergency_exit",
    "fire_extinguisher",
    "status",
  ];

  return (
    <div className="min-h-screen bg-[#ede8f5] flex p-4 gap-6">
      
      {/* SIDEBAR */}
      <aside className="w-64 px-6 py-6 rounded-2xl bg-white flex flex-col justify-between">
        <div>
          <div className="font-bold text-lg mb-8">🎓 TREMAD SCHOOLS</div>
          <ul className="space-y-2 text-gray-700 text-sm">
            <Link to="/principal/teachers">
              <SidebarItem icon={HomeIcon} label="Dashboard" />
            </Link>
            <SidebarItem icon={BuildingOffice2Icon} label="Classrooms" active />
            <Link to="/principal/labs">
              <SidebarItem icon={BeakerIcon} label="Labs" />
            </Link>
          </ul>
        </div>
        <Link to={"/"}>
          <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50">
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Logout
          </button>
        </Link>
      </aside>

      {/* MAIN */}
      <main className="flex-1">
        <div className="mb-6 bg-gray-100 px-6 py-4 rounded-2xl flex justify-between">
          <h2 className="text-xl font-bold text-gray-700">Classroom Management</h2>
          <button
            onClick={() => setShowForm(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            + Add Classroom
          </button>
        </div>

        {/* CLASSROOM LIST */}
        <div className="space-y-6">
          {classrooms.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl p-6 shadow">
              
              <div className="flex justify-between mb-4">
                <h3 className="font-semibold text-lg">
                  Class {c.class_name}{c.section} — Room {c.room_number}
                </h3>

                <div className="flex gap-3">
                  <PencilSquareIcon
                    className="w-5 h-5 text-blue-600 cursor-pointer"
                    onClick={() => handleEdit(c)}
                  />
                  <TrashIcon
                    className="w-5 h-5 text-red-600 cursor-pointer"
                    onClick={() => handleDelete(c.id)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                {fieldsToShow.map((field) => (
                  <Info
                    key={field}
                    label={field.replace(/_/g, " ").toUpperCase()}
                    value={c[field]}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* MODAL FORM */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <form
            onSubmit={handleSubmit}
            className="bg-white p-8 rounded-2xl w-full max-w-4xl overflow-y-auto max-h-[90vh]"
          >
            <h3 className="text-xl font-semibold mb-4">
              {editItem ? "Edit Classroom" : "Add Classroom"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.keys(emptyForm).map((key) => (
                <div key={key}>
                  <label className="text-sm text-gray-600 block mb-1">
                    {key.replace(/_/g, " ").toUpperCase()}
                  </label>
                  <input
                    name={key}
                    value={form[key]}
                    onChange={handleChange}
                    type={key === "last_inspection" ? "date" : "text"}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-200 rounded-lg">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 bg-purple-600 text-white rounded-lg">
                {loading ? "Saving..." : editItem ? "Update" : "Submit"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* UI Helpers */
const SidebarItem = ({ icon: Icon, label, active }) => (
  <li className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer ${
    active ? "bg-purple-400 text-white font-semibold" : "hover:bg-purple-100"
  }`}>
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

export default PrincipalClassrooms;
