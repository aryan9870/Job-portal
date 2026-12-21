import React, { useContext, useEffect } from "react";
import Navbar from "../components/Navbar";
import { useState } from "react";
import { assets } from "../assets/assets";
import Footer from "../components/Footer";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { AlertContext } from "../context/AlertContext";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import ChatBox from "../components/ChatBoxApplicant";

const Applictions = () => {
  const { backendUrl, setShowChat, showChat, setSelectedRecruiter, setConversationId, user} = useContext(AppContext);
  const { showAlert } = useContext(AlertContext);
  const [isEdit, setIsEdit] = useState(false);
  const [resume, setResume] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fecthJobApplications = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/applications", {
        withCredentials: true,
      });
      if (data.success) {
        console.log(data.applications);
        setAppliedJobs(data.applications);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fecthJobApplications();
  }, []);

  const saveResume = async (e) => {
    e.preventDefault();
    setLoading(true);
    console.log(resume);
    const formData = new FormData();
    formData.append("resume", resume);
    try {
      const { data } = await axios.post(
        backendUrl + "/api/users/resume",
        formData,
        { withCredentials: true },
      );
      if (data.success) {
        showAlert(data.message, "success");
        setIsEdit(false);
      }
    } catch (error) {
      showAlert(error?.responce?.data?.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const showChatWindow = async (job) => {
    try {
        // 1. Create or get conversation
        const { data } = await axios.post(
            backendUrl + "/api/chats",
            {
                jobId: job.job_id,
                recruiterId: job.recruiter_id,
                applicantId: user.id
            },
            { withCredentials: true }
        );

        if (data.success) {

          console.log(data)

            // 2. Set selected recruiter
            setSelectedRecruiter({
                id: job.recruiter_id,
                name: job.recruiter_name,
                image: job.recruiter_image
            });

            // 3. Store conversation ID
            setConversationId(data.conversation.id);

            // 4. Open chat window
            setShowChat(true);
        }

    } catch (error) {
        showAlert(
            error.response?.data?.message || "Something went wrong",
            "error"
        );
    }
  };


  return (
    <>
      <Navbar />
      <div className="container min-h-[65vh] px-4 xl:px-10 mx-auto my-10">
        <h2 className="text-xl font-semibold">Your Resume</h2>
        <div className="flex gap-2 mb-6 mt-3">
          {isEdit ? (
            <>
              <label
                className="flex items-center cursor-pointer"
                htmlFor="resumeUpload"
              >
                <p className="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg mr-2">
                  {resume ? resume.name : "Select Resume"}
                </p>
                <input
                  onChange={(e) => setResume(e.target.files[0])}
                  type="file"
                  accept=".pdf,application/pdf"
                  name="resume"
                  id="resumeUpload"
                  hidden
                />
                <img src={assets.profile_upload_icon} alt="" />
              </label>
              <button
                onClick={saveResume}
                className="bg-green-100 border border-green-400 rounded-lg px-4 py-2 cursor-pointer"
              >
                {loading ? <i class="fa-solid fa-spinner fa-spin"></i> : "Save"}
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              {resume ? (
                <a
                  href={URL.createObjectURL(resume)}
                  download={resume.name || "resume.pdf"}
                  className="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg cursor-pointer"
                >
                  Download
                </a>
              ) : null}
              <button
                onClick={() => setIsEdit(true)}
                className="text-gray-500 border border-gray-200 rounded-lg px-4 py-2 cursor-pointer"
              >
                Upload
              </button>
            </div>
          )}
        </div>
        {appliedJobs.length < 1 ? (
          <div className="container min-h-[50vh] flex flex-col items-center justify-center text-center mx-auto px-4">
            <h2 className="text-3xl font-bold mb-3">
              <i className="fa-solid fa-briefcase"></i> No Applications Yet
            </h2>

            <p className="text-gray-500 mb-6">
              You haven't applied to any jobs yet. Start exploring and apply
              now!
            </p>

            <button
              onClick={() => navigate("/")}
              className="px-4 py-3 mt-4 bg-black text-white rounded"
            >
              Browse Jobs
            </button>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-semibold mb-4">Jobs Applied</h2>
            <table className="min-w-full bg-white border rounded-lg border-gray-200">
              <thead>
                <tr>
                  <th className="py-3 px-4 border-b text-left border-gray-200">
                    Company
                  </th>
                  <th className="py-3 px-4 border-b text-left border-gray-200">
                    Job Title
                  </th>
                  <th className="py-3 px-4 border-b text-left border-gray-200 max-sm:hidden">
                    Location
                  </th>
                  <th className="py-3 px-4 border-b text-left border-gray-200 max-sm:hidden">
                    Date
                  </th>
                  <th className="py-3 px-4 border-b text-left border-gray-200 max-sm:hidden">
                    Message
                  </th>
                  <th className="py-3 px-4 border-b text-left border-gray-200">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {appliedJobs.map((job, index) => {
                  return (
                    <tr key={index}>
                      <td className="py-3 px-4 flex items-center gap-2 border-b border-gray-200">
                        <img
                          className="w-8 h-8"
                          src={job.recruiter_image}
                          alt=""
                        />
                        {job.recruiter_name}
                      </td>
                      <td className="py-2 px-4 border-b border-gray-200 sm:text-lg text-xs">
                        {job.job_title}
                      </td>
                      <td className="py-2 px-4 border-b border-gray-200 max-sm:hidden">
                        {job.job_location}
                      </td>
                      <td className="py-2 px-4 border-b border-gray-200 max-sm:hidden">
                        {moment(job.created_at).format("ll")}
                      </td>
                      <td className="py-2 px-4 border-b border-gray-200 max-sm:hidden pl-10">
                        <button onClick={() => showChatWindow(job)} className="cursor-pointer"><i className="fa-regular fa-message"></i></button>
                      </td>
                      <td className="py-2 px-4 border-b border-gray-200">
                        <span
                          className={`${job.status == "accepted" ? "bg-green-100" : job.status == "rejected" ? "bg-red-100" : "bg-blue-100"} px-4 py-1.5 rounded`}
                        >
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {showChat && <ChatBox />}
      </div>
      <Footer />
    </>
  );
};

export default Applictions;
