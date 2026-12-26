import React, { useContext } from 'react'
import { assets } from '../assets/assets'
import { useState } from 'react';
import { AppContext } from '../context/AppContext';

const Hero = () => {

    const { setIsSearched, setSearchFilter, jobs } = useContext(AppContext);
    const [search, setSearch] = useState({title: '', location: ''});

    const handleChange = (e) => {
        const { name, value } = e.target;

        setSearch(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        setSearchFilter(search);
        setIsSearched(true);
        setSearch({title: '', location: ''});
    }


  return (
    <div className='container xl:px-10 mx-auto my-10 '>
        <div className='bg-linear-to-r from-purple-800 to-purple-950  p-10 text-white py-16 text-center mx-2 rounded-xl'>
            <h2 className='text-2xl md:text-3xl lg:text-4xl font-medium mb-4'>Over {jobs.length}+ jobs to apply</h2>
            <p className='mb-8 max-w-xl mx-auto text-sm font-light px-5'>Your Next Big Career Move Starts Right Here - Explore the Best Job Opportunities and Take the First Step Toward Your Future!</p>
            <div className='flex items-center justify-between bg-white rounded text-gray-600 max-w-xl pl-4 sm:mx-auto'>
                <div className='flex items-center '>
                    <img className='h-4 sm:h-5' src={assets.search_icon} alt="" />
                    <input name='title' value={search.title} onChange={handleChange} type="text" placeholder='Search for jobs' className='p-2 rounded outline-none w-full max-sm:text-xs' />
                </div>
                <div className='flex items-center'>
                    <img className='h-4 sm:h-5' src={assets.location_icon} alt="" />
                    <input name='location' value={search.location} onChange={handleChange} type="text" placeholder='Location' className='p-2 rounded outline-none w-full max-sm:text-xs' />
                </div>
                <button onClick={handleSubmit} className='bg-blue-600 px-6 py-2 rounded text-white m-1 cursor-pointer'>Search</button>
            </div>
        </div>
        <div className="border border-gray-300 shadow-md mx-2 mt-5 p-6 rounded-md flex">
            <div className='flex justify-center gap-10 lg:gap-16 flex-wrap'>
                <p className='font-medium'>Trusted by</p>
                <img className='h-6' src={assets.microsoft_logo} alt="" />
                <img className='h-6' src={assets.accenture_logo} alt="" />
                <img className='h-6' src={assets.adobe_logo} alt="" />
                <img className='h-6' src={assets.walmart_logo} alt="" />
                <img className='h-6' src={assets.samsung_logo} alt="" />
                <img className='h-6' src={assets.amazon_logo} alt="" />
            </div>
        </div>
    </div>
  )
}

export default Hero