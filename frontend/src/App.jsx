import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import Newsroom from './components/Newsroom';

// A simple auth wrapper
const PrivateRoute = ({ children }) => {
  const userId = localStorage.getItem('userId');
  return userId ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <div className="page-wrapper">
        <div className="bg-glow"></div>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route 
            path="/" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route
            path="/newsroom"
            element={
              <PrivateRoute>
                <Newsroom />
              </PrivateRoute>
            }
          />
          <Route
            path="/newsroom/:sectionId"
            element={
              <PrivateRoute>
                <Newsroom />
              </PrivateRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
