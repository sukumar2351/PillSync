import React from "react";
import PatientDashboard from "./PatientDashboard";

const Schedule = (props) => {
  return <PatientDashboard {...props} activeSection="schedule" />;
};

export default Schedule;
