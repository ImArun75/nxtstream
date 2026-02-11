import { Component } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { NxtStreamProvider, withNxtStream } from './context/NxtStreamContext';
import { withSocket } from './hooks/useSocket';
import { getUserReactions, getProfile } from './services/api';
import Header from './components/Header/Header';
import Sidebar from './components/Sidebar/Sidebar';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Home from './pages/Home/Home';
import Trending from './pages/Trending/Trending';
import Gaming from './pages/Gaming/Gaming';
import VideoPlayer from './pages/VideoPlayer/VideoPlayer';
import SavedVideos from './pages/SavedVideos/SavedVideos';
import WatchHistory from './pages/WatchHistory/WatchHistory';
import Profile from './pages/Profile/Profile';
import NotFound from './pages/NotFound/NotFound';
import './App.css';

class AppLayoutBase extends Component {
  state = {
    sidebarOpen: false,
  };

  componentDidMount() {
    this.loadAppData();
  }

  componentDidUpdate(prevProps) {
    if (this.props.nxtStream.state.token !== prevProps.nxtStream.state.token) {
      this.loadAppData();
    }
  }

  loadAppData = async () => {
    const { nxtStream } = this.props;
    const { state, dispatch } = nxtStream;

    if (state.token) {
      try {
        // Fetch Profile (includes theme)
        const userData = await getProfile(state.token);
        dispatch({ type: 'SET_USER_DATA', payload: userData });

        // Fetch Reactions
        const reactions = await getUserReactions(state.token);
        const reactionsMap = {};
        reactions.forEach(r => { reactionsMap[r.video_id] = r.type; });
        dispatch({ type: 'SET_REACTIONS', payload: reactionsMap });
      } catch (err) {
        console.error('Failed to load app data', err);
      }
    }
  };

  toggleSidebar = () => {
    this.setState(prevState => ({ sidebarOpen: !prevState.sidebarOpen }));
  };

  closeSidebar = () => {
    this.setState({ sidebarOpen: false });
  };

  render() {
    const { sidebarOpen } = this.state;

    return (
      <>
        <Header onToggleSidebar={this.toggleSidebar} />
        <Sidebar isOpen={sidebarOpen} onClose={this.closeSidebar} />
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/trending" element={<ProtectedRoute><Trending /></ProtectedRoute>} />
            <Route path="/gaming" element={<ProtectedRoute><Gaming /></ProtectedRoute>} />
            <Route path="/videos/:id" element={<ProtectedRoute><VideoPlayer /></ProtectedRoute>} />
            <Route path="/saved-videos" element={<ProtectedRoute><SavedVideos /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><WatchHistory /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="*" element={<ProtectedRoute><NotFound /></ProtectedRoute>} />
          </Routes>
        </AnimatePresence>
      </>
    );
  }
}

const AppLayout = withSocket(withNxtStream(AppLayoutBase));

export default class App extends Component {
  render() {
    return (
      <NxtStreamProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/*" element={<AppLayout />} />
          </Routes>
        </BrowserRouter>
      </NxtStreamProvider>
    );
  }
}
