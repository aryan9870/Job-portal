import React, { useContext } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Applyjob from "./pages/Applyjob";
import Applictions from "./pages/Applictions";
import RecruiterLogin from "./components/RecruiterLogin";
import { AppContext } from "./context/AppContext";
import UserLogin from "./components/UserLogin";
import Dashboard from "./pages/Dashboard";
import AddJob from "./pages/AddJob";
import ManageJobs from "./pages/ManageJobs";
import ViewApplications from "./pages/ViewApplications";
import "quill/dist/quill.snow.css";
import Alert from "./components/Alert";
import Loading from "./components/Loading";
import ResetPassword from "./pages/ResetPassword";

const App = () => {
  const { showRecruiterLogin, showUserLogin, isLoggedIn, user, isAuthLoading } =
    useContext(AppContext);

  if (isAuthLoading) {
    return <Loading />;
  }

  return (
    <div>
      <Alert />
      {showRecruiterLogin && <RecruiterLogin />}
      {showUserLogin && <UserLogin />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/apply-job/:id" element={<Applyjob />} />
        {isLoggedIn && user?.role === "applicant" && (
          <Route path="/applications" element={<Applictions />} />
        )}
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        {isLoggedIn && user?.role === "recruiter" && (
          <>
            <Route path="/dashboard" element={<Dashboard />}>
              <Route index element={<ManageJobs />} />
              <Route path="add-job" element={<AddJob />} />
              <Route path="manage-jobs" element={<ManageJobs />} />
              <Route path="view-applications" element={<ViewApplications />} />
            </Route>
          </>
        )}

        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  );
};

export default App;
