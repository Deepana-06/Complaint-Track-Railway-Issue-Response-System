import React, { useState, useEffect } from 'react';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import '../assets/admin.css'; // Import your custom CSS for styling
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
  } from 'recharts';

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

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('Users');
  const [users, setUsers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [majorEnquiries, setMajorEnquiries] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [analyticsData, setAnalyticsData] = useState([]);
  const [analyticsOverview, setAnalyticsOverview] = useState({});

  useEffect(() => {
    if (activeTab === 'Users') {
      fetchUsers();
    } else if (activeTab === 'Enquiries' || activeTab === 'Major Enquiries' || activeTab === 'Analytics') {
      fetchEnquiries();
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/getUsers');
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchEnquiries = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'userForms'));
      const enquiryData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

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
      const highPriorityEnquiries = processedEnquiries.filter(e => e.priorityClass === 'High');
      setMajorEnquiries(highPriorityEnquiries);

      if (activeTab === 'Analytics') {
        generateAnalytics(processedEnquiries);
      }
    } catch (error) {
      console.error('Error fetching enquiries:', error);
    }
  };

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

  const generateAnalytics = processedEnquiries => {
    const typeCounts = processedEnquiries.reduce((acc, enquiry) => {
      acc[enquiry.type] = (acc[enquiry.type] || 0) + 1;
      return acc;
    }, {});

    const highPriorityCount = processedEnquiries.filter(e => e.priorityClass === 'High').length;
    const mediumPriorityCount = processedEnquiries.filter(e => e.priorityClass === 'Medium').length;
    const lowPriorityCount = processedEnquiries.filter(e => e.priorityClass === 'Low').length;

    setAnalyticsData(
      Object.keys(typeCounts).map(type => ({
        name: type,
        High: processedEnquiries.filter(e => e.type === type && e.priorityClass === 'High').length,
        Medium: processedEnquiries.filter(e => e.type === type && e.priorityClass === 'Medium').length,
        Low: processedEnquiries.filter(e => e.type === type && e.priorityClass === 'Low').length,
      }))
    );

    setAnalyticsOverview({
      highPriorityCount,
      mediumPriorityCount,
      lowPriorityCount,
    });
  };

  const renderAnalytics = () => (
    <div>
      <h3>Analytics Overview</h3>
      <p><strong>Total High Priority Enquiries:</strong> {analyticsOverview.highPriorityCount}</p>
      <p><strong>Total Medium Priority Enquiries:</strong> {analyticsOverview.mediumPriorityCount}</p>
      <p><strong>Total Low Priority Enquiries:</strong> {analyticsOverview.lowPriorityCount}</p>

      <h4>Enquiry Type and Priority Levels</h4>
      <ResponsiveContainer width="100%" height={400}>
        <AreaChart data={analyticsData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="High" stackId="1" stroke="#ff4d4d" fill="#ffcccc" />
          <Area type="monotone" dataKey="Medium" stackId="1" stroke="#ffd633" fill="#fff0b3" />
          <Area type="monotone" dataKey="Low" stackId="1" stroke="#4d94ff" fill="#b3d9ff" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  const renderTable = () => {
    if (activeTab === 'Users') {
      return (
        <table className="data-table">
          <thead>
            <tr>
              <th>UID</th>
              <th>Email</th>
              <th>Username</th>
              <th>Phone</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.uid}>
                <td>{user.uid}</td>
                <td>{user.email}</td>
                <td>{user.displayName}</td>
                <td>{user.phoneNumber}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    } else if (activeTab === 'Enquiries') {
      return (
        <table className="data-table">
          <thead>
            <tr>
              <th>Track ID</th>
              <th>Email</th>
              <th>Type</th>
              <th>Sub-Type</th>
              <th>Date</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map(enquiry => (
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
                <td>{enquiry.subType}</td>
                <td>{enquiry.date}</td>
                <td>{enquiry.priorityClass}</td>
                <td>{enquiry.status || 'In Progress'}</td>
                <td>{enquiry.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    } else if (activeTab === 'Major Enquiries') {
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
            {majorEnquiries.map(enquiry => (
              <tr key={enquiry.id}>
                <td>{enquiry.trackId}</td>
                <td>{enquiry.email}</td>
                <td>{enquiry.type}</td>
                <td>{enquiry.priorityClass}</td>
                <td>{enquiry.status || 'In Progress'}</td>
                <td>{enquiry.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    } else if (activeTab === 'Analytics') {
      return renderAnalytics();
    }
    return <p>Select a tab to view data</p>;
  };

  return (
    <div className="admin-dashboard">
      <aside className="sidebar">
        <h2 className="sidebar-title">Admin Dashboard</h2>
        <ul className="sidebar-menu">
          <li className={activeTab === 'Users' ? 'active' : ''} onClick={() => setActiveTab('Users')}>
            Users
          </li>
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
          <li
            className={activeTab === 'Analytics' ? 'active' : ''}
            onClick={() => setActiveTab('Analytics')}
          >
            Analytics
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

export default AdminDashboard;

