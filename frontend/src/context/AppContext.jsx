import { createContext, useContext, useState } from "react";

const AppContext = createContext();

export const AppProvider = ({ children }) => {

  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  return (
    <AppContext.Provider
      value={{
        tasks,
        setTasks,

        reports,
        setReports,

        attendance,
        setAttendance,

        feedbacks,
        setFeedbacks,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  return useContext(AppContext);
};