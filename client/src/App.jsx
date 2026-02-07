import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import IssueForm from './pages/IssueForm';
import LoadingScreen from './components/LoadingScreen';
import Navbar from './components/Navbar';
import { useState, useEffect } from 'react';

function App() {
  const [user, setUser] = useState(null); // Auth state stub
  const [loading, setLoading] = useState(true);

  // Verify auth on load (check localStorage)
  useEffect(() => {
    const savedUser = localStorage.getItem('userInfo');
    if (savedUser) setUser(JSON.parse(savedUser));

    // Simulate loading time for splash screen
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <Router>
      <div className="min-h-screen bg-gray-100 font-sans text-gray-900">
        <Navbar user={user} setUser={setUser} />
        <div className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/register" element={<Register setUser={setUser} />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/submit-complaint" element={<IssueForm />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
