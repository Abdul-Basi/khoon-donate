import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { Home } from './pages/Home'
import { Search } from './pages/Search'
import { Register } from './pages/Register'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Emergency } from './pages/Emergency'
import { Camps } from './pages/Camps'
import { Hospitals } from './pages/Hospitals'
import { About } from './pages/About'
import { Admin } from './pages/Admin'
import { AdminLogin } from './pages/AdminLogin'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="search" element={<Search />} />
          <Route path="register" element={<Register />} />
          <Route path="login" element={<Login />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="emergency" element={<Emergency />} />
          <Route path="camps" element={<Camps />} />
          <Route path="hospitals" element={<Hospitals />} />
          <Route path="about" element={<About />} />
        </Route>
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App