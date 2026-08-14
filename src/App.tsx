import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage/LandingPage';
import SignIn from './pages/Auth/SignIn';
import SignUp from './pages/Auth/SignUp';
import Dashboard from './pages/Dashboard/Dashboard';
import Layout from './components/Layout';


const App = () => {
  return (
    <>
    <BrowserRouter>
      <Routes >
        <Route path="/" element={<Layout />}>
          <Route path="" element={<LandingPage />} />
          <Route path="signin" element={<SignIn />} />
          <Route path="signup" element={<SignUp />} />
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
      </Routes>

    </BrowserRouter>
    
    </>
  )
}

export default App