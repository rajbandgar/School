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

const formTemplate = {
  lab_name: "",
  lab_code: "",
  subject: "",
  floor: "",
  building: "",
  capacity: "",
  incharge: "",
  assistant: "",
  equipment_count: "",
  computers: "",
  internet: "",
  safety_equipment: "",
  fire_extinguisher: "",
  ventilation: "",
  power_backup: "",
  last_audit: "",
  next_audit: "",
  utilization: "",
  maintenance_cost: "",
  cleanliness: "",
  remarks: "",
  status: "active",
};

const PrincipalLabs = () => {
  const [labs, setLabs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(formTemplate);
  const [loading, setLoading] = useState(false);
  const [editItem, setEditItem] = useState(null);

  useEffect(() => {
    fetchLabs();
  }, []);

  const fetchLabs = async () => {
    try {
      const res = await api.get("/principal/labs");
      setLabs(res.data);
    } catch (err) {
      console.error("Fetch labs error", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const resetForm = () => {
    setForm(formTemplate);
    setEditItem(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      capacity: Number(form.capacity),
      equipment_count: Number(form.equipment_count),
      computers: Number(form.computers),
    };

    try {
      if (editItem) {
        await api.put(`/principal/labs/${editItem.id}`, payload);
      } else {
        await api.post("/principal/labs", payload);
      }
      fetchLabs();
      resetForm();
    } catch (err) {
      console.error("Save lab error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (lab) => {
    setEditItem(lab);
    setForm(lab);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lab?")) return;
    try {
      await api.delete(`/principal/labs/${id}`);
      fetchLabs();
    } catch (err) {
      console.error("Delete lab error", err);
    }
  };

  const fields = Object.keys(formTemplate);

  return (
    <div className="min-h-screen bg-[#ede8f5] flex p-4 gap-6">

      {/* SIDEBAR (CLASSROOM STYLE) */}
      <aside className="w-64 bg-white rounded-2xl p-6 flex flex-col justify-between shadow-lg">

        <div>
          <div className="font-bold text-lg mb-8">🎓 TREMAD SCHOOLS</div>

          <ul className="space-y-2 text-sm text-gray-700">
            <Link to="/principal/teachers">
              <SidebarItem icon={HomeIcon} label="Dashboard" />
            </Link>
            <Link to="/principal/classrooms">
              <SidebarItem icon={BuildingOffice2Icon} label="Classrooms" />
            </Link>

            <SidebarItem icon={BeakerIcon} label="Labs" active />
          </ul>
        </div>

        <Link to={"/"}>
          <button className="flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg">
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Logout
          </button>
        </Link>
      </aside>

      {/* MAIN */}
      <main className="flex-1">

        {/* HEADER */}
        <div className="bg-white rounded-2xl px-6 py-4 flex justify-between items-center shadow mb-6">
          <h2 className="text-xl font-semibold">Lab Management</h2>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg"
          >
            + Add Lab
          </button>
        </div>

        {/* LAB LIST */}
        <div className="space-y-6">
          {labs.map((l) => (
            <div key={l.id} className="bg-white rounded-2xl p-6 shadow">

              <div className="flex justify-between mb-4">
                <h3 className="font-semibold text-lg text-gray-800">
                  {l.lab_name} ({l.lab_code})
                </h3>

                <div className="flex gap-3">
                  <PencilSquareIcon
                    className="w-5 h-5 text-blue-600 cursor-pointer hover:scale-110 transition"
                    onClick={() => handleEdit(l)}
                  />
                  <TrashIcon
                    className="w-5 h-5 text-red-600 cursor-pointer hover:scale-110 transition"
                    onClick={() => handleDelete(l.id)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                {fields.map((f) => (
                  <Info key={f} label={f.replace(/_/g, " ").toUpperCase()} value={l[f]} />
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
            className="bg-white p-8 rounded-2xl w-full max-w-4xl overflow-y-auto max-h-[90vh] shadow-xl"
          >
            <h3 className="text-xl font-semibold mb-4 text-gray-700">
              {editItem ? "Edit Lab" : "Add Lab"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map((field) => (
                <div key={field}>
                  <label className="text-sm text-gray-600 block mb-1">
                    {field.replace(/_/g, " ").toUpperCase()}
                  </label>
                  <input
                    name={field}
                    value={form[field]}
                    onChange={handleChange}
                    type={field.includes("audit") ? "date" : "text"}
                    className="border rounded-lg px-3 py-2 w-full text-sm"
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

/* Helper Components */
const SidebarItem = ({ icon: Icon, label, active }) => (
  <li
    className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer ${
      active ? "bg-purple-500 text-white" : "hover:bg-purple-100"
    }`}
  >
    <Icon className="w-5 h-5" /> {label}
  </li>
);

const Info = ({ label, value }) => (
  <div>
    <p className="text-gray-500">{label}</p>
    <p className="font-medium text-gray-700">{value || "—"}</p>
  </div>
);

export default PrincipalLabs;
