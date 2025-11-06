import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ScheduleView from './components/ScheduleView';
import ClientsView from './components/ClientsView';
import PetManagement from './components/PetManagement';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import { 
  appointments as initialAppointments, 
  tutors as initialTutors, 
  pets as initialPets 
} from './services/mockData';
import { Appointment, Tutor, Pet } from './types';

type View = 'dashboard' | 'schedule' | 'clients' | 'petmanagement';
type AppMode = 'admin' | 'public';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [appMode, setAppMode] = useState<AppMode>('admin');

  // Lift state up to manage data changes
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [tutors, setTutors] = useState<Tutor[]>(initialTutors);
  const [pets, setPets] = useState<Pet[]>(initialPets);

  const handleBookAppointment = (newTutor: Tutor, newPet: Pet, newAppointment: Appointment) => {
    const existingTutor = tutors.find(t => t.email === newTutor.email);
    const nowIso = new Date().toISOString();
    const appointmentDate = new Date(newAppointment.dateTime).toISOString();

    if (existingTutor) {
      const petRecord: Pet = { ...newPet, tutorId: existingTutor.id };
      const appointmentRecord: Appointment = {
        ...newAppointment,
        petId: petRecord.id,
        tutorId: existingTutor.id,
        dateTime: appointmentDate,
        createdAt: newAppointment.createdAt ?? nowIso,
        updatedAt: nowIso,
      };

      setPets(prevPets => [...prevPets, petRecord]);
      setAppointments(prevAppointments => [...prevAppointments, appointmentRecord]);
    } else {
      const tutorRecord: Tutor = { ...newTutor };
      const petRecord: Pet = { ...newPet, tutorId: tutorRecord.id };
      const appointmentRecord: Appointment = {
        ...newAppointment,
        petId: petRecord.id,
        tutorId: tutorRecord.id,
        dateTime: appointmentDate,
        createdAt: newAppointment.createdAt ?? nowIso,
        updatedAt: nowIso,
      };

      setTutors(prevTutors => [...prevTutors, tutorRecord]);
      setPets(prevPets => [...prevPets, petRecord]);
      setAppointments(prevAppointments => [...prevAppointments, appointmentRecord]);
    }

    alert('Agendamento realizado com sucesso! Você será redirecionado para o painel de admin.');
    setAppMode('admin');
    setCurrentView('schedule');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard appointments={appointments} />;
      case 'schedule':
        return <ScheduleView appointments={appointments} pets={pets} tutors={tutors} />;
      case 'clients':
        return <ClientsView pets={pets} tutors={tutors} />;
      case 'petmanagement':
        return <PetManagement pets={pets} tutors={tutors} />;
      default:
        return <Dashboard appointments={appointments} />;
    }
  };

  const getTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Dashboard';
      case 'schedule':
        return 'Agenda do Dia';
      case 'clients':
        return 'Clientes e Pets';
      default:
        return 'Dashboard';
    }
  };
  
  if (appMode === 'public') {
    return <LandingPage switchToAdminView={() => setAppMode('admin')} onBookAppointment={handleBookAppointment} />;
  }

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800">
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        switchToPublicView={() => setAppMode('public')}
      />
      <main className="flex-1 flex flex-col overflow-y-auto">
        <Header title={getTitle()} />
        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
