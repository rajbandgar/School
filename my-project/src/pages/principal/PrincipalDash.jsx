import React, { useEffect, useState } from "react"
import {
  HomeIcon,
  BuildingOffice2Icon,
  BeakerIcon,
  PlusIcon,
  TrashIcon,
  ArrowRightOnRectangleIcon,
  UserGroupIcon,
  CurrencyRupeeIcon,
} from "@heroicons/react/24/outline"
import { Link } from "react-router-dom"
import api from "../../services/api"

const stats = [
  { title: "Total Students", value: "1,250", icon: UserGroupIcon },
  { title: "Total Teachers", value: "68", icon: UserGroupIcon },
  { title: "Fees Collected", value: "₹48,75,000", icon: CurrencyRupeeIcon },
]

const PrincipalDashboard = () => {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)

  const [showModal, setShowModal] = useState(false)
  const [editTeacher, setEditTeacher] = useState(null)

  const initialForm = {
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    emergency_contact: "",
    qualification: "",
    experience_years: "",
    subject: "",
    employment_type: "",
    salary: "",
    blood_group: "",
    class_incharge: "",
    city: "",
    state: "",
    address: "",
    date_of_birth: "",
    joining_date: "",
  }

  const [teacherForm, setTeacherForm] = useState(initialForm)

  useEffect(() => {
    fetchTeachers()
  }, [])

  const fetchTeachers = async () => {
    try {
      setLoading(true)
      const res = await api.get("/principal/teachers")
      setTeachers(res.data.items || [])
    } catch (err) {
      console.error(err)
      alert("Failed to load teachers")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Delete teacher?")) return
    try {
      await api.delete(`/principal/teachers/${id}`)
      setTeachers(prev => prev.filter(t => t.id !== id))
    } catch (err) {
      console.error(err)
      alert("Failed to delete teacher")
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setTeacherForm(p => ({ ...p, [name]: value }))
  }

  const startEdit = (t) => {
    setEditTeacher(t)
    setTeacherForm({
      first_name: t.first_name,
      last_name: t.last_name,
      email: t.email,
      phone: t.phone,
      emergency_contact: t.Emergency_contact,
      qualification: t.Qualification,
      experience_years: t.years_of_experience,
      subject: t.subject_specialization,
      employment_type: t.Employment,
      salary: t.salary,
      blood_group: t.Blood_group,
      class_incharge: t.ClassIncharge,
      city: t.City,
      state: t.State,
      address: t.address,
      date_of_birth: t.DOB,
      joining_date: t.Joining_date,
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const payload = {
      first_name: teacherForm.first_name,
      last_name: teacherForm.last_name,
      email: teacherForm.email,
      phone: teacherForm.phone,
      Emergency_contact: teacherForm.emergency_contact,
      Qualification: teacherForm.qualification,
      years_of_experience: Number(teacherForm.experience_years),
      subject_specialization: teacherForm.subject,
      Employment: teacherForm.employment_type,
      salary: Number(teacherForm.salary),
      Blood_group: teacherForm.blood_group,
      ClassIncharge: teacherForm.class_incharge,
      City: teacherForm.city,
      State: teacherForm.state,
      address: teacherForm.address,
      DOB: teacherForm.date_of_birth,
      Joining_date: teacherForm.joining_date,
      status: "active",
    }

    try {
      if (editTeacher) {
        await api.put(`/principal/teachers/${editTeacher.id}`, payload)
      } else {
        await api.post(`/principal/teachers`, payload)
      }

      setShowModal(false)
      setEditTeacher(null)
      setTeacherForm(initialForm)
      fetchTeachers()
    } catch (err) {
      console.error(err)
      alert("Failed to save teacher")
    }
  }

  return (
    <div className="min-h-screen bg-[#ede8f5] flex p-4 gap-6">
      <aside className="w-64 px-6 py-6 rounded-2xl bg-white flex flex-col justify-between">
        <div>
          <div className="font-bold text-lg mb-8">🎓 TREMAD SCHOOLS</div>
          <ul className="space-y-2 text-sm text-gray-700">
            <SidebarItem icon={HomeIcon} label="Dashboard" active />
            <Link to="/principal/classrooms">
              <SidebarItem icon={BuildingOffice2Icon} label="Classrooms" />
            </Link>
            <Link to="/principal/labs">
              <SidebarItem icon={UserGroupIcon} label="Teachers" />
            </Link>
          
          </ul>
        </div>
        <Link to={"/"}>
          <button className="flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Logout
          </button>
        </Link>
      </aside>

      <main className="flex-1">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {stats.map((s, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm">
              <p className="text-sm text-gray-500">{s.title}</p>
              <p className="text-2xl font-semibold">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 bg-gray-100 px-6 py-4 rounded-2xl flex justify-between">
          <h2 className="text-xl font-bold text-gray-700">Teacher Management</h2>
          <button
            onClick={() => { setEditTeacher(null); setShowModal(true); }}
            className="flex items-center gap-2 bg-purple-400 text-white px-4 py-2 rounded-lg hover:bg-purple-500"
          >
            <PlusIcon className="w-4 h-4" />
            Add Teacher
          </button>
        </div>

        <div className="bg-gray-100 p-6 rounded-2xl space-y-6">
          {loading ? (
            <p>Loading...</p>
          ) : teachers.length === 0 ? (
            <p>No teachers found.</p>
          ) : (
            teachers.map((t) => (
              <div key={t.id} className="bg-white p-6 rounded-2xl shadow">
                <div className="flex justify-between">
                  <h3 className="font-semibold text-lg">
                    {t.first_name} {t.last_name}
                  </h3>

                  <div className="flex gap-3">
                    <button onClick={() => startEdit(t)} className="text-blue-600">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(t.id)} className="text-red-600">
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                  <Info label="Subject" value={t.subject_specialization} />
                  <Info label="Qualification" value={t.Qualification} />
                  <Info label="Experience" value={`${t.years_of_experience} yrs`} />
                  <Info label="Employment" value={t.Employment} />
                  <Info label="Salary" value={t.salary} />
                  <Info label="Blood Group" value={t.Blood_group} />
                  <Info label="Class Incharge" value={t.ClassIncharge} />
                  <Info label="Phone" value={t.phone} />
                  <Info label="Emergency Contact" value={t.Emergency_contact} />
                  <Info label="Email" value={t.email} />
                  <Info label="City" value={t.City} />
                  <Info label="State" value={t.State} />
                  <Info label="DOB" value={t.DOB} />
                  <Info label="Joining Date" value={t.Joining_date} />
                  <Info label="Address" value={t.address} />
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {showModal && (
        <TeacherModal
          form={teacherForm}
          setForm={setTeacherForm}
          onSubmit={handleSubmit}
          onClose={() => { setShowModal(false); setEditTeacher(null); }}
        />
      )}
    </div>
  )
}

// Modal Component
const TeacherModal = ({ form, setForm, onSubmit, onClose }) => (
  <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
    <form
      onSubmit={onSubmit}
      className="bg-white p-8 rounded-2xl w-full max-w-3xl overflow-y-auto max-h-[90vh]"
    >
      <h3 className="text-xl font-semibold mb-4">Teacher Form</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.keys(form).map(key => (
          <Input
            key={key}
            label={key}
            name={key}
            value={form[key]}
            onChange={(e) => setForm(p => ({ ...p, [key]: e.target.value }))}
          />
        ))}
      </div>

      <div className="flex justify-end gap-4 mt-6">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-gray-200 rounded-lg"
        >
          Cancel
        </button>
        <button type="submit" className="px-5 py-2 bg-purple-600 text-white rounded-lg">
          Submit
        </button>
      </div>
    </form>
  </div>
)

const SidebarItem = ({ icon: Icon, label, active }) => (
  <li className={`flex items-center gap-3 px-3 py-2 rounded-lg ${active ? "bg-purple-400 text-white" : "hover:bg-gray-100"}`}>
    <Icon className="w-5 h-5" />
    {label}
  </li>
)

const Info = ({ label, value }) => (
  <div>
    <p className="text-gray-500">{label}</p>
    <p className="font-medium">{value || "—"}</p>
  </div>
)

const Input = ({ label, ...props }) => (
  <div>
    <label className="text-sm text-gray-600">{label.replace(/_/g, " ")}</label>
    <input {...props} className="w-full border rounded-lg px-3 py-2" />
  </div>
)

export default PrincipalDashboard
