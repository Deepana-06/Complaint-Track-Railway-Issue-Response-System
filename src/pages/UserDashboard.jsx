import React, { useState, useEffect } from 'react';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { initializeApp } from 'firebase/app';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const firebaseConfig = {
  apiKey: "AIzaSyAth9C58p4ues2bKlJSx4pZE47SaxQqauo",
  authDomain: "jpro-firebase.firebaseapp.com",
  projectId: "jpro-firebase",
  storageBucket: "jpro-firebase.firebasestorage.app",
  messagingSenderId: "747381925733",
  appId: "1:747381925733:web:372a903a009406635b638c",
  measurementId: "G-WHT8YLLE30"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

const UserDashboard = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [error, setError] = useState('');
  const [pnrType, setPnrType] = useState('');
  const [pnrNo, setPnrNo] = useState('');
  const [utsNo, setUtsNo] = useState('');
  const [trainNo, setTrainNo] = useState('');
  const [type, setType] = useState('');
  const [subType, setSubType] = useState('');
  const [date, setDate] = useState('');
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [trackId, setTrackId] = useState('');

  useEffect(() => {
    // Restore OTP verification state and email from localStorage
    const verified = localStorage.getItem('otpVerified');
    const storedEmail = localStorage.getItem('email');
    if (verified === 'true' && storedEmail) {
      setOtpVerified(true);
      setEmail(storedEmail);
    }
  }, []);

  const typeOptions = [
    { label: 'Medical Assistance', subTypes: ['Medical Assistance'] },
    {
      label: 'Security',
      subTypes: [
        'Eve-teasing/Misbehaviour with lady passengers/Rape',
        'Theft of Passengers Belongings/Snatching',
        'Unauthorized person in Ladies/Disabled Coach/SLR/Reserve Coach',
        'Harassment/Extortion by Security Personnel/Railway personnel',
        'Nuisance by Hawkers/Beggar/Eunuch',
        'Luggage Left Behind/Unclaimed/Suspected Articles',
        'Passenger Missing/Not responding call',
        'Smoking/Drinking Alcohol/Narcotics',
        'Dacoity/Robbery/Murder/Riots',
        'Quarrelling/Hooliganism',
        'Passenger fallen down',
        'Nuisance by passenger',
        'Misbehaviour'
      ]
    },
    {
      label: 'Divyangjan Facilities',
      subTypes: [
        'Divyangjan coach unavailability',
        'Divyangjan toilet /washbasin',
        'Braille signage in coach',
        'Others'
      ]
    },
    {
      label: 'Facilities for Women with Special Needs',
      subTypes: ['Baby Food']
    },
    {
      label: 'Electrical Equipment',
      subTypes: [
        'Air Conditioner',
        'Fans',
        'Lights',
        'Charging Points',
        'Others'
      ]
    },
    {
      label: 'Coach - Cleanliness',
      subTypes: [
        'Toilet',
        'Washbasin',
        'Cockroach / Rodents',
        'Coach Interior',
        'Coach Exterior',
        'Others'
      ]
    },
    {
      label: 'Punctuality',
      subTypes: [
        'NTES APP',
        'Late Running',
        'Others'
      ]
    },
    {
      label: 'Water Availability',
      subTypes: [
        'Packaged Drinking Water',
        'Rail Neer'
      ]
    },
    {
      label: 'Coach - Maintenance',
      subTypes: [
        'Window/Seat Broken',
        'Window/Door locking problem',
        'Tap leaking/Tap not working',
        'Broken/Missing Toilet Fittings',
        'Jerks/Abnormal Sound',
        'Others'
      ]
    },
    {
      label: 'Catering and Vending Services',
      subTypes: [
        'Overcharging',
        'Service Quality & Hygiene',
        'Food Quality & Quantity',
        'E-Catering',
        'Food & Water Not Available',
        'Others'
      ]
    },
    {
      label: 'Staff Behaviour',
      subTypes: ['Staff Behaviour']
    },
    {
      label: 'Corruption/Bribery',
      subTypes: ['Corruption / Bribery']
    },
    {
      label: 'Bed Roll',
      subTypes: [
        'Dirty / Torn',
        'OverCharging',
        'Non Availability',
        'Others'
      ]
    },
    {
      label: 'Miscellaneous',
      subTypes: ['Miscellaneous']
    }
  ];

  const sendOtp = async () => {
    if (!email) {
      setError('Please enter a valid email.');
      return;
    }
    setError('');
    try {
      const response = await axios.post('http://localhost:5000/sendOtp', { email });
      if (response.data.success) {
        setOtpSent(true);
        alert('OTP has been sent to your email.');
      } else {
        setError('Failed to send OTP. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while sending OTP.');
    }
  };
  


  const verifyOtp = async () => {
    if (!otp) {
      setError('Please enter the OTP.');
      return;
    }
    setError('');
    try {
      const response = await axios.post('http://localhost:5000/verifyOtp', { email, otp });
      if (response.data.success) {
        setOtpVerified(true);
        alert('OTP verified successfully.');
      } else {
        setError('Invalid OTP. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while verifying OTP.');
    }
  };

  const handleTypeChange = (e) => {
    setType(e.target.value);
    setSubType('');
    setShowAlert(e.target.value === 'Miscellaneous');
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otpVerified) {
      setError('Please verify your OTP before submitting the form.');
      return;
    }

    try {
      const generatedTrackId = `TRACKID-${uuidv4().slice(0, 8)}`;
      setTrackId(generatedTrackId);
      const formData = {
        email,
        pnrType,
        pnrNo,
        utsNo,
        trainNo,
        type,
        subType,
        date,
        description,
        fileData: file ? await convertFileToBase64(file) : null,
        trackId: generatedTrackId,
      };

      const docRef = await addDoc(collection(db, 'userForms'), formData);
      alert(`Form submitted successfully! Your TRACK ID is: ${generatedTrackId}`);


      resetForm();
    } catch (err) {
      console.error('Error submitting form:', err);
      setError('An error occurred while submitting the form.');
    }
  };


  const saveToFirestore = async (encodedFile) => {
    try {
      const docRef = await addDoc(collection(db, 'userForms'), {
        email,
        pnrType,
        pnrNo,
        utsNo,
        trainNo,
        type,
        subType,
        date,
        description,
        fileData: encodedFile || null,
      }, FormData);

      alert(`Form submitted successfully! Document ID: ${docRef.id}`);

      // Reset form fields
      setEmail('');
      setOtp('');
      setPnrType('');
      setPnrNo('');
      setUtsNo('');
      setTrainNo('');
      setType('');
      setSubType('');
      setDate('');
      setFile(null);
      setDescription('');
      localStorage.removeItem('otpVerified'); // Clear OTP status after submission
      localStorage.removeItem('email');
    } catch (err) {
      console.error('Error submitting form:', err);
      setError('An error occurred while submitting the form.');
    }
  };

  const resetOtp = () => {
    setOtp('');
    setOtpVerified(false);
    setOtpSent(false);
    localStorage.removeItem('otpVerified');
    localStorage.removeItem('email');
  };
  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  return (
    <div className="p-8 bg-gray-100">
      <section className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-4">Train and Ticket Assistance</h1>
        <p className="text-lg text-gray-700">Verify your email to proceed.</p>
      </section>

      <form onSubmit={handleSubmit} className="bg-white p-8 shadow-lg rounded-lg space-y-6">
        <div className="flex items-center space-x-2">
          <input
            type="email"
            placeholder="Email ID"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <button
            type="button"
            onClick={sendOtp}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Get OTP
          </button>
        </div>

        {otpSent && (
          <div className="mt-4">
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full p-2 border rounded"
            />
            <button
              type="button"
              onClick={verifyOtp}
              className="bg-green-500 text-white px-4 py-2 mt-2 rounded"
            >
              Verify OTP
            </button>
          </div>
        )}

        {otpVerified && (
          <div className="space-y-6">
            <div className="flex space-x-4">
              <select
                value={pnrType}
                onChange={(e) => setPnrType(e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="">Select PNR or UTS</option>
                <option value="PNR">PNR</option>
                <option value="UTS">UTS</option>
              </select>

              {pnrType === 'PNR' && (
                <input
                  type="text"
                  placeholder="PNR No"
                  value={pnrNo}
                  onChange={(e) => setPnrNo(e.target.value)}
                  className="w-full p-2 border rounded"
                />
              )}

              {pnrType === 'UTS' && (
                <input
                  type="text"
                  placeholder="UTS No"
                  value={utsNo}
                  onChange={(e) => setUtsNo(e.target.value)}
                  className="w-full p-2 border rounded"
                />
              )}
            </div>

            <div className="space-y-4">
              <select
                value={type}
                onChange={handleTypeChange}
                className="w-full p-2 border rounded"
              >
                <option value="">Select Type</option>
                {typeOptions.map((option) => (
                  <option key={option.label} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={subType}
                onChange={(e) => setSubType(e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="">Select Sub-Type</option>
                {typeOptions
                  .find((option) => option.label === type)?.subTypes.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
              </select>
            </div>

            {showAlert && <p className="text-red-500">Miscellaneous selected.</p>}

            <div>
              <label className="block text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Upload File</label>
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Description</label>
              <textarea
                placeholder="Enter details"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2 border rounded h-32"
              ></textarea>
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Submit
              </button>
              <button
                type="button"
                onClick={() => {
                  resetOtp
                  setEmail('');
                  setOtp('');
                  setPnrType('');
                  setPnrNo('');
                  setUtsNo('');
                  setTrainNo('');
                  setType('');
                  setSubType('');
                  setDate('');
                  setFile(null);
                  setDescription('');
                }}
                className="w-full py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {error && <p className="text-red-500">{error}</p>}
        {trackId && (
          <div className="mt-4 bg-green-100 p-4 rounded shadow">
            <p className="text-green-800 font-semibold">Your enquiry has been submitted successfully!</p>
            <p>
              <strong>TRACK ID:</strong> {trackId}
            </p>
            <p>Please save this TRACK ID for future reference.</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default UserDashboard;