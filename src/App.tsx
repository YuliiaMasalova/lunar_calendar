import { Navigate, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Starfield } from './components/Starfield';
import { DailyForecast } from './pages/DailyForecast';
import { MonthlyCalendar } from './pages/MonthlyCalendar';
import { todayIn } from './utils/timezone';
import { useLocation } from './context/LocationContext';

/** Redirect to today's forecast: today in the chosen city's timezone. */
function TodayRedirect() {
  const { timeZone } = useLocation();
  return <Navigate to={`/day/${todayIn(timeZone)}`} replace />;
}

export function App() {
  return (
    <div className="flex min-h-full flex-col">
      <Starfield />
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<TodayRedirect />} />
          <Route path="/day/:date" element={<DailyForecast />} />
          <Route path="/calendar/:year/:month" element={<MonthlyCalendar />} />
          <Route path="*" element={<TodayRedirect />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
