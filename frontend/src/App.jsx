import { useState } from 'react'
import './App.css'
import Initial from './pages/Initial'
import { BrowserRouter, Routes, Route} from "react-router-dom";
import Perfil from './pages/Perfil';
// import { WalletProvider } from './context/WalletContext';
import WalletProvider from './context/WalletContext';

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      <WalletProvider>
        <Routes>
          <Route path="/" element={<Initial/>}/>
          <Route path="/perfil" element={<Perfil/>}/>
        </Routes>
      </WalletProvider>
    </BrowserRouter>
  );
}

export default App;
