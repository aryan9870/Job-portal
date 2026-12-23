import React from 'react'
import { useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { AlertContext } from '../context/AlertContext';
import { useNavigate } from 'react-router-dom';


const ResetPassword = () => {

  const { backendUrl } = useContext(AppContext);
  const { showAlert } = useContext(AlertContext);
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${backendUrl}/api/users/reset-password/${token}`, { password, confirmPassword });
      if (response.status === 200) {
        showAlert(response.data.message, "success");
        navigate("/");
      }
    } catch (error) {
      showAlert(error.response.data.message, "error");
    }
  }


  return (
    <form className='flex flex-col items-center justify-center h-screen gap-4 max-w-md mx-auto'>
      <div className='flex flex-col items-center justify-center gap-4'>
        <h1 className='text-2xl font-bold'>Reset Password</h1>
        <p className='text-gray-500'>Enter your new password</p>
      </div>
        <input value={password} onChange={(e) => setPassword(e.target.value)} className='w-full p-2 rounded-md border border-gray-300' type="password" placeholder="New Password" />
        <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className='w-full p-2 rounded-md border border-gray-300' type="password" placeholder="Confirm Password" />
        <button onClick={handleSubmit} className='w-full p-2 rounded-md bg-blue-500 text-white' type="submit">Reset Password</button>
    </form>
  );
};

export default ResetPassword;