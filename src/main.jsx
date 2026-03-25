import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// import App from './App.jsx'
import Home from './Home.jsx'
import Login from './Login.jsx'
import About from './About.jsx'
import Admin from './Admin.jsx'
import Signup from './Signup.jsx'
import {createBrowserRouter, RouterProvider} from "react-router-dom";

const router = createBrowserRouter([
  {path: "/", element: <Home />},
  {path: "/entrar", element: <Login />},
  {path: "/sobre", element: <About />},
  {path: "/admin", element: <Admin />},
  {path: "/cadastro", element: <Signup />},
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router}/>
  </StrictMode>,
)