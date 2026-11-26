import { useState } from 'react'
import './App.css'
import Initial from './pages/Initial'
import { BrowserRouter, Routes, Route} from "react-router-dom";
import Perfil from './pages/Perfil';
// import { WalletProvider } from './context/WalletContext';
import WalletProvider from './context/WalletContext';
import CriarProjeto from './pages/CriarProjeto.jsx'
import ListarProjetos from './pages/ListarProjetos.jsx';
import DetalhesProjeto from './pages/DetalhesProjeto.jsx';

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      <WalletProvider>
        <Routes>
          <Route path="/" element={<Initial/>}/>
          <Route path="/perfil" element={<Perfil/>}/>
          <Route path="/perfil/criar-projeto" element={<CriarProjeto/>}/>
          <Route path="/listar-projetos" element={<ListarProjetos/>}/>
          <Route path="/projeto/:endereco" element={<DetalhesProjeto/>}/>
        </Routes>
      </WalletProvider>
    </BrowserRouter>
  );
}

export default App;
