import React, { useState } from 'react';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyAth9C58p4ues2bKlJSx4pZE47SaxQqauo",
  authDomain: "jpro-firebase.firebaseapp.com",
  projectId: "jpro-firebase",
  storageBucket: "jpro-firebase.firebasestorage.app",
  messagingSenderId: "747381925733",
  appId: "1:747381925733:web:372a903a009406635b638c",
  measurementId: "G-WHT8YLLE30",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const TrackEnquiry = () => {
  const [trackId, setTrackId] = useState('');
  const [enquiry, setEnquiry] = useState(null);
  const [error, setError] = useState('');

  const handleTrackEnquiry = async () => {
    if (!trackId.startsWith('TRACKID')) {
      setError('Invalid TRACKID format.');
      setEnquiry(null);
      return;
    }

    try {
      const q = query(collection(db, 'userForms'), where('trackId', '==', trackId));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const result = querySnapshot.docs[0].data();
        setEnquiry(result);
        setError('');
      } else {
        setError('No enquiry found for this TRACKID.');
        setEnquiry(null);
      }
    } catch (err) {
      console.error('Error fetching enquiry:', err);
      setError('An error occurred while fetching the enquiry.');
      setEnquiry(null);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-gradient-to-r from-gray-200 to-gray-400 text-gray-800 p-6">
      <header className="text-center mt-10">
        <h1 className="text-3xl font-bold mb-6">Track Your Enquiry</h1>
      </header>

      <div className="w-full max-w-md bg-white shadow-lg p-6 rounded-lg">
        <input
          type="text"
          value={trackId}
          onChange={(e) => setTrackId(e.target.value)}
          placeholder="Enter TRACKID"
          className="w-full border border-gray-300 rounded-md p-3 mb-4 focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleTrackEnquiry}
          className="w-full bg-blue-500 text-white py-3 rounded-md hover:bg-blue-600 transition"
        >
          Track
        </button>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>

      {enquiry && (
        <div className="mt-8 bg-white shadow-lg p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-4">Enquiry Details</h2>
          <p><strong>Type:</strong> {enquiry.type}</p>
          <p>
            <strong>Status:</strong>{' '}
            {enquiry.status ? enquiry.status : <span className="text-yellow-500">In Progress</span>}
          </p>
          <p><strong>Description:</strong> {enquiry.description}</p>
          {enquiry.status === 'Fixed' && (
            <p className="text-green-500 font-bold mt-4">This enquiry is resolved.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default TrackEnquiry;
