import { useState, useEffect } from "react";

import {
  getProfile,
  updateProfile,
} from "../services/authService";

import DashboardLayout from "../layouts/DashboardLayout";

import {
  FaUser,
  FaEnvelope,
  FaShieldAlt,
} from "react-icons/fa";

function Profile() {
  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    role: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getProfile();

      setProfile({
        fullName: data.full_name || "",
        email: data.email || "",
        role: data.role || "",
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleSave = async () => {
    try {
      await updateProfile({
        full_name: profile.fullName,
        email: profile.email,
      });

      alert("Profile Updated Successfully");

      fetchProfile();

      setIsEditing(false);
    } catch (error) {
      console.error(error);

      alert("Failed To Update Profile");
    }
  };

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <DashboardLayout>

      <h1 className="text-4xl font-bold mb-6">
        My Profile
      </h1>

      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl shadow-xl p-8 text-white mb-8">

        <div className="flex flex-col md:flex-row items-center gap-6">

          <div className="w-32 h-32 rounded-full bg-white text-blue-600 flex items-center justify-center text-5xl font-bold shadow-lg">
            {profile.fullName
              ? profile.fullName.charAt(0).toUpperCase()
              : "U"}
          </div>

          <div>

            <h2 className="text-4xl font-bold">
              {profile.fullName}
            </h2>

            <p className="mt-2 text-blue-100 text-lg">
              {profile.email}
            </p>

            <div
              className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full font-medium ${
                profile.role === "Mentor"
                  ? "bg-purple-100 text-purple-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              <FaShieldAlt />
              {profile.role}
            </div>

          </div>

        </div>

      </div>

      <div className="bg-white rounded-3xl shadow-lg p-8">

        <div className="flex justify-between items-center mb-8">

          <h2 className="text-2xl font-bold">
            Profile Information
          </h2>

          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl"
            >
              Edit Profile
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl"
            >
              Save Profile
            </button>
          )}

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div>
            <label className="flex items-center gap-2 font-semibold mb-2">
              <FaUser />
              Full Name
            </label>

            <input
              type="text"
              name="fullName"
              value={profile.fullName}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full border p-3 rounded-xl"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 font-semibold mb-2">
              <FaEnvelope />
              Email
            </label>

            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full border p-3 rounded-xl"
            />
          </div>

        </div>

      </div>

    </DashboardLayout>
  );
}

export default Profile;