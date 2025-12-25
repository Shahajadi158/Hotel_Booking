import { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Rooms from './pages/Rooms';
import Booking from './pages/Booking';
import Contact from './pages/Contact';
import { Page } from './types';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();

  const handleNavigate = (page: Page, roomId?: string) => {
    setCurrentPage(page);
    if (roomId) {
      setSelectedRoomId(roomId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigate} />;
      case 'rooms':
        return <Rooms onNavigate={handleNavigate} />;
      case 'booking':
        return <Booking selectedRoomId={selectedRoomId} />;
      case 'contact':
        return <Contact />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentPage={currentPage} onNavigate={handleNavigate} />
      <main>{renderPage()}</main>
      <Footer />
    </div>
  );
}

export default App;
