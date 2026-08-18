import React from "react";
import PatientDashboard from "./PatientDashboard";

const Medicines = (props) => {
  return <PatientDashboard {...props} activeSection="medicines" />;
};

export default Medicines;
