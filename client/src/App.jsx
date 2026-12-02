import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import WikiList from './pages/WikiList.jsx';
import WikiDetail from './pages/WikiDetail.jsx';
import WikiEdit from './pages/WikiEdit.jsx';
import Datasets from './pages/Datasets.jsx';
import Members from './pages/Members.jsx';
import { Spinner } from './components/Ui.jsx';

function Protected() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 text-sm text-slate-400">
        <Spinner /> 正在验证登录状态…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Layout />;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return children;
}

function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="text-sm font-medium text-slate-500">页面不存在</p>
      <Link to="/" className="btn-outline mt-4">
        返回首页
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestOnly>
            <Login />
          </GuestOnly>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnly>
            <Register />
          </GuestOnly>
        }
      />
      <Route element={<Protected />}>
        <Route path="/" element={<Home />} />
        <Route path="/wiki" element={<WikiList />} />
        <Route path="/wiki/new" element={<WikiEdit />} />
        <Route path="/wiki/:id" element={<WikiDetail />} />
        <Route path="/wiki/:id/edit" element={<WikiEdit />} />
        <Route path="/datasets" element={<Datasets />} />
        <Route path="/members" element={<Members />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
