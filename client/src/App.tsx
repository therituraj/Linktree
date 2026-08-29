import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage/LandingPage';
import SignIn from './pages/Auth/SignIn';
import SignUp from './pages/Auth/SignUp';
import Dashboard from './pages/Dashboard/Dashboard';
import Layout from './Layouts/Layout';
import { Toaster } from 'react-hot-toast';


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
      </Routes>

    </BrowserRouter>
    
    </>
  )
}

export default App