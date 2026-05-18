import  {BrowserRouter ,Route,Routes} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Signup from './pages/signup';
import Login from './pages/login';
import Home from './pages/home';
import ProtectedRoute from './components/protectedRoute';
import Loader from './components/loader';
import { useSelector } from 'react-redux';
import Profile from './pages/profile';

function App() {
  const {loader } = useSelector(state => state.loaderReducer);
  return (
  <div>
    <Toaster position="top-center" reverseOrder={false}/>
    {loader && <Loader />}
    <BrowserRouter>
      <Routes>
        <Route path="/profile" element={<Profile   />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
   </div>
  );
}

export default App;
