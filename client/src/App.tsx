import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage/LandingPage';
import SignIn from './pages/Auth/SignIn';
import SignUp from './pages/Auth/SignUp';
import Dashboard from './pages/Dashboard/Dashboard';
import Layout from './Layouts/Layout';
import { Toaster } from 'react-hot-toast';
import Admin from "./pages/Admin/Admin"
import LinkPages from './pages/LinkPages/LinkPages';
import Profile from './pages/Dashboard/Profile';
import Analytics from './pages/Dashboard/Analytics';
import Links from './pages/Dashboard/Links';
import Notes from './pages/Dashboard/Notes';
import Appearance from './pages/Dashboard/Appearance';

const App = () => {
  return (
    <>
    <BrowserRouter>
      <Toaster/>
      <Routes >
        <Route path="/" element={<Layout />}>
          <Route path="" element={<LandingPage />} />
          <Route path="signin" element={<SignIn />} />
          <Route path="signup" element={<SignUp />} />
        </Route>

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="links" element={<Links />} />
          <Route path="notes" element={<Notes />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="appearance" element={<Appearance />} />
          <Route path="/:username" element={<LinkPages />} />

        <Route path="admin" element={<Admin />} />
      </Routes>

    </BrowserRouter>
    
    </>
  )
}

export default App