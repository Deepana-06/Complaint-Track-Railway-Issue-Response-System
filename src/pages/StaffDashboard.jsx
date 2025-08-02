import React, { useState, useEffect } from 'react';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import '../assets/admin.css'; // Import your custom CSS for styling

const firebaseConfig = {
  apiKey: "AIzaSyAth9C58p4ues2bKlJSx4pZE47SaxQqauo",
  authDomain: "jpro-firebase.firebaseapp.com",
  projectId: "jpro-firebase",
  storageBucket: "jpro-firebase.firebasestorage.app",
  messagingSenderId: "747381925733",
  appId: "1:747381925733:web:372a903a009406635b638c",
  measurementId: "G-WHT8YLLE30",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const StaffDashboard = () => {
  const [activeTab, setActiveTab] = useState('Enquiries');
  const [enquiries, setEnquiries] = useState([]);
  const [majorEnquiries, setMajorEnquiries] = useState([]);

  // Fetch enquiries on component mount and when the active tab changes
  useEffect(() => {
    if (activeTab === 'Enquiries' || activeTab === 'Major Enquiries') {
      fetchEnquiries();
    }
  }, [activeTab]);

  // Fetch all enquiries from Firestore
  const fetchEnquiries = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'userForms'));
      const enquiryData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Process enquiries to calculate priority and assign classes
      const processedEnquiries = enquiryData.map(enquiry => {
        const priorityScore = calculatePriority(enquiry);
        return {
          ...enquiry,
          priorityScore,
          priorityClass:
            priorityScore > 75 ? 'High' : priorityScore > 50 ? 'Medium' : 'Low',
        };
      });

      setEnquiries(processedEnquiries);

      // Filter high-priority enquiries for Major Enquiries
      const highPriorityEnquiries = processedEnquiries.filter(e => e.priorityClass === 'High');
      setMajorEnquiries(highPriorityEnquiries);
    } catch (error) {
      console.error('Error fetching enquiries:', error);
    }
  };

  // Calculate priority score based on type and urgency
  const calculatePriority = enquiry => {
    const typeWeights = {
      'Medical Assistance': 100,
      Security: 80,
      'Divyangjan Facilities': 60,
      'Coach - Maintenance': 50,
      Miscellaneous: 30,
    };
    const typeWeight = typeWeights[enquiry.type] || 10;
    const urgencyScore = enquiry.date ? new Date(enquiry.date).getTime() : Date.now();

    return typeWeight + Math.max(0, 100 - (Date.now() - urgencyScore) / (1000 * 60 * 60 * 24));
  };

  // Update the status of an enquiry
  const updateStatus = async (id, status) => {
    try {
      const enquiryRef = doc(db, 'userForms', id);
      await updateDoc(enquiryRef, { status });
      fetchEnquiries(); // Refresh data
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Render table based on the active tab
  const renderTable = () => {
    const data = activeTab === 'Enquiries' ? enquiries : majorEnquiries;

    return (
      <table className="data-table">
        <thead>
          <tr>
            <th>Track ID</th>
            <th>Email</th>
            <th>Type</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {data.map(enquiry => (
            <tr
              key={enquiry.id}
              style={{
                backgroundColor:
                  enquiry.priorityClass === 'High'
                    ? 'red'
                    : enquiry.priorityClass === 'Medium'
                    ? 'yellow'
                    : 'green',
              }}
            >
              <td>{enquiry.trackId}</td>
              <td>{enquiry.email}</td>
              <td>{enquiry.type}</td>
              <td>{enquiry.priorityClass}</td>
              <td>
                <select
                  value={enquiry.status || 'In Progress'}
                  onChange={e => updateStatus(enquiry.id, e.target.value)}
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Fixed">Fixed</option>
                </select>
              </td>
              <td>{enquiry.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className="admin-dashboard">
      <aside className="sidebar">
        <h2 className="sidebar-title">Staff Dashboard</h2>
        <ul className="sidebar-menu">
          <li
            className={activeTab === 'Enquiries' ? 'active' : ''}
            onClick={() => setActiveTab('Enquiries')}
          >
            Enquiries
          </li>
          <li
            className={activeTab === 'Major Enquiries' ? 'active' : ''}
            onClick={() => setActiveTab('Major Enquiries')}
          >
            Major Enquiries
          </li>
        </ul>
      </aside>

      <main className="content">
        <h2 className="content-title">{activeTab}</h2>
        <div className="content-body">{renderTable()}</div>
      </main>
    </div>
  );
};

export default StaffDashboard;
