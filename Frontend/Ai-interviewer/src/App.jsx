import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useParams } from 'react-router-dom';
import LandingPage from './pages/LandingPage'
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Contact from "./components/Contact";
import ProtectedRoute from './components/ProtectedRoute';
import Interview from './components/Interview';
import Setting from './components/Setting';
import './App.css'

function App() {

  return (
    <>
       
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element = {<Setting />} />
        <Route path="/interview" element={
          <ProtectedRoute>
            <Interview />
          </ProtectedRoute>
        } />

        
        
        

      </Routes>
        
        

    </>
  )
}


export default App;
