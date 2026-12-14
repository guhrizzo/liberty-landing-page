import { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Landing from './Landing';
import LimpaNome from './limpa-nome';
import Quitacao from './quitacao';
import Aguarde from './Aguarde';
import { DarkModeProvider } from './DarkModeContext';
import { AuthProvider } from './portal/AuthContext';
import ProtectedRoute from './portal/ProtectedRoute';
import Proprietario from './portal/Proprietario';
import Login from './portal/Login';
import Dashboard from './portal/Dashboard';


function App() {
  

  return (
    <DarkModeProvider>
      <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/limpa-nome' element={<LimpaNome />} />
          <Route path='/aguarde' element={<Aguarde />} />
          <Route path='/entrar' element={<Login />} />
          <Route path='/proprietario' element={<Proprietario />} />
          <Route path='/painel' element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path='/' element={<Quitacao />} />
          <Route path='*' element={''} />
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </DarkModeProvider>
  );
}

export default App;
