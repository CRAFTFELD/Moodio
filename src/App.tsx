import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import SiteFooter from "./components/SiteFooter";
import Home from "./pages/Home";
import Maker from "./pages/Maker";
import Result from "./pages/Result";
import Saved from "./pages/Saved";
import TrackDetail from "./pages/TrackDetail";

function App() {
  return (
    <div className="app-shell">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/maker" element={<Maker />} />
          <Route path="/result" element={<Result />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/track/:id" element={<TrackDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}

export default App;
