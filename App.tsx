
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.tsx';
import Footer from './components/Footer.tsx';
import Home from './pages/Home.tsx';
import FindCenter from './pages/FindCenter.tsx';
import MedicalTech from './pages/MedicalTech.tsx';
import BookSlot from './pages/BookSlot.tsx';
import Donors from './pages/Donors.tsx';

const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/find" element={<FindCenter />} />
          <Route path="/tech" element={<MedicalTech />} />
          <Route path="/book" element={<BookSlot />} />
          <Route path="/donors" element={<Donors />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;
