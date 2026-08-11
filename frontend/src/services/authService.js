import axios from "axios";

const AUTH_URL = "http://localhost:5000/api/auth";
const PROFILE_URL = "http://localhost:5000/api/profile";
const ATTENDANCE_URL = "http://localhost:5000/api/attendance";
const TASK_URL = "http://localhost:5000/api/tasks";

// Register User
export const registerUser = async (userData) => {
  const response = await axios.post(
    `${AUTH_URL}/register`,
    userData
  );

  return response.data;
};

// Login User
export const loginUser = async (userData) => {
  const response = await axios.post(
    `${AUTH_URL}/login`,
    userData
  );

  return response.data;
};

// Get Profile
export const getProfile = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(
    PROFILE_URL,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Update Profile
export const updateProfile = async (
  profileData
) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    PROFILE_URL,
    profileData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Get Attendance
export const getAttendance = async () => {
  const token = localStorage.getItem("token");

  console.log("TOKEN FROM STORAGE =", token);

  const response = await axios.get(
    ATTENDANCE_URL,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Add Attendance
export const addAttendance = async (
  attendanceData
) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    ATTENDANCE_URL,
    attendanceData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Delete Attendance
export const deleteAttendance = async (
  id
) => {
  const token = localStorage.getItem("token");

  const response = await axios.delete(
    `${ATTENDANCE_URL}/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Get Tasks
export const getTasks = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(
    TASK_URL,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Add Task
export const addTask = async (taskData) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    TASK_URL,
    taskData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Delete Task
export const deleteTask = async (id) => {
  const token = localStorage.getItem("token");

  const response = await axios.delete(
    `${TASK_URL}/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const updateTask = async (
  id,
  taskData
) => {
  const token =
    localStorage.getItem("token");

  const response =
    await axios.put(
      `${TASK_URL}/${id}`,
      taskData,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

  return response.data;
};

const PROGRESS_URL =
  "http://localhost:5000/api/progress";

export const getProgress =
  async () => {
    const token =
      localStorage.getItem("token");

    const response =
      await axios.get(
        PROGRESS_URL,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

  const REPORT_URL =
  "http://localhost:5000/api/reports";

// Get Reports
export const getReports =
  async () => {
    const token =
      localStorage.getItem("token");

    const response =
      await axios.get(
        REPORT_URL,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

// Add Report
export const addReport =
  async (reportData) => {
    const token =
      localStorage.getItem("token");

    const response =
      await axios.post(
        REPORT_URL,
        reportData,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };


export const updateReport =
  async (id, reportData) => {

    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await axios.put(
        `${REPORT_URL}/${id}`,
        reportData,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

// Delete Report
export const deleteReport =
  async (id) => {
    const token =
      localStorage.getItem("token");

    const response =
      await axios.delete(
        `${REPORT_URL}/${id}`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

  const DASHBOARD_URL =
  "http://localhost:5000/api/dashboard";
  export const getDashboardStats =
  async () => {
    const token =
      localStorage.getItem("token");

    const response =
      await axios.get(
        DASHBOARD_URL,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

  const USER_URL =
  "http://localhost:5000/api/users";

export const getInterns =
  async () => {

    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await axios.get(
        `${USER_URL}/interns`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };


  const FEEDBACK_URL =
"http://localhost:5000/api/feedback";

export const getFeedbacks =
async () => {

  const token =
    localStorage.getItem(
      "token"
    );

  const response =
    await axios.get(
      FEEDBACK_URL,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

  return response.data;
};

export const addFeedback =
async (feedbackData) => {

  const token =
    localStorage.getItem(
      "token"
    );

  const response =
    await axios.post(
      FEEDBACK_URL,
      feedbackData,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

  return response.data;
};

export const updateFeedback =
async (
  id,
  feedbackData
) => {

  const token =
    localStorage.getItem(
      "token"
    );

  const response =
    await axios.put(
      `${FEEDBACK_URL}/${id}`,
      feedbackData,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

  return response.data;
};

export const deleteFeedback =
async (id) => {

  const token =
    localStorage.getItem(
      "token"
    );

  const response =
    await axios.delete(
      `${FEEDBACK_URL}/${id}`,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

  return response.data;
};




  export const getInternProgress =
  async (userId) => {

    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await axios.get(
        `${PROGRESS_URL}/${userId}`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };