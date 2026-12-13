import React from 'react';
import { LayoutDashboard, Video, FileText, BarChart2, Settings, LogOut, BrainCircuit } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const navItems = [
    { name: 'Home', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'Mock Interviews', icon: <Video size={20} />, path: '/interview' },
    { name: 'Settings', icon: <Settings size={20} />, path: '/settings' },
  ];
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <BrainCircuit size={28} color="var(--accent-color)" />
        <span>NextInterview</span>
      </div>
      <div className="sidebar-nav">
        {navItems.map((item) => (
          <div
            key={item.name}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            {item.icon}
            <span>{item.name}</span>
          </div>
        ))}
      </div>
    
      <button className="btn-danger">
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </div>
  );
};
export default Sidebar;
