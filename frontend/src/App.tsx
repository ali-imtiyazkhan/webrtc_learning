import { BrowserRouter, Routes, Route, Link } from "react-router-dom"
import Sender from "./components/Sender"
import Receiver from "./components/Receiver"

function Home() {
  return (
    <div>
      <h1>WebRTC Video Call</h1>
      <nav>
        <Link to="/sender">Sender</Link> | <Link to="/receiver">Receiver</Link>
      </nav>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sender" element={<Sender />} />
        <Route path="/receiver" element={<Receiver />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
