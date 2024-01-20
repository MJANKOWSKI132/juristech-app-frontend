import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect, useHistory } from 'react-router-dom';
import { Box, Button, createMuiTheme, CssBaseline, LinearProgress, ThemeProvider, Typography } from '@material-ui/core';
import * as pdfjs from 'pdfjs-dist';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import AnalysisHistory from './components/AnalysisHistory';
import CustomPromptsView from './components/CustomPromptsView';
import { eventBus } from './utils/event-bus';
import { Color, ToggleButton, ToggleButtonGroup } from '@material-ui/lab';
import GenericSnackbar from './components/GenericSnackbar';
import { SnackbarOpenEventType } from './utils/event-types';
import InitialStepper from './components/InitialStepper';
import { useSelector } from 'react-redux';
import { RootState } from './reducers';
import { useDispatch } from 'react-redux';
import { changeTheme } from './actions/change-theme.action';
import Lottie from 'react-lottie';
import { defaultOptions } from './utils/default-lottie-options';
import emailVerificationLottieData from './lottie/email-verification.json';
import ArrowBackIosOutlinedIcon from '@material-ui/icons/ArrowBackIosOutlined';
import ProtectedRoute from './components/ProtectedRoute';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword'; 
import PDFChat from './components/PDFChat';
import getAppID from './utils/get-app-id';
import Pricing from './components/Pricing';
import InviteFriend from './components/InviteFriend';
import RegisteredUserRoute from './components/RegisteredUserRoute';
import { useAuth } from './AuthProvider';
import { Actions } from './types';
import ChatbotView from './components/ChatbotView';
import ChatbotList from './components/ChatbotList';
import { retrieveCompletedProcesses } from './actions/retrieve-completed-processes.action';
import { retrieveUserChatbots } from './actions/retrieve-user-chatbots.action';
import { retrieveChatbots } from './actions/retrieve-chatbots.action';
import WebSearchChatbot from './components/WebSearchChatbot';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<Color>('success');
  const [showSnackbarUndo, setShowSnackbarUndo] = useState(false);
  const [snackbarUndo, setSnackbarUndo] = useState<(() => Promise<any>) | null>(null);
  const [autoHideDuration, setAutoHideDuration] = useState(4000);
  const [emailVerificationInProgress, setEmailVerificationInProgress] = useState(false);
  const dispatch = useDispatch();
  const { darkMode } = useSelector((state: RootState) => state.theme);
  const { initialising, user } = useAuth();

  
  const [referrer, setReferrer] = useState<string | null>(null);

  const darkTheme = createMuiTheme({
    palette: {
      background: {
        paper: '#161A1D',
        default: '#1C2125'
      },
      action: {
        hover: 'rgb(7, 8, 9)',
        selected: 'rgb(7, 8, 9)'
      },
      type: 'dark'
    },
    overrides: {
      MuiIconButton: {
        root: {
          color: 'white'
        },
      },
      MuiListItem: {
        root: {
          '&.Mui-selected': {
            backgroundColor: 'rgb(7, 8, 9)'
          },
          '&.Mui-selected:hover': {
            backgroundColor: 'rgb(7, 8, 9)',
            opacity: 0.8,
            transition: '0.2s'
          }
        },
        button: {
          '&:hover': {
            backgroundColor: 'rgb(7, 8, 9)',
            opacity: 0.8,
            transition: '0.2s'
          }
        }
      }
    }
  });

  const lightTheme = createMuiTheme({
    palette: {
      background: {
        paper: '#F7F8F9',
        default: '#FFFFFF'
      },
      type: 'light'
    },
    overrides: {
      MuiIconButton: {
        root: {
          color: 'black'
        },
      },
      MuiListItem: {
        root: {
          selected: {
            backgroundColor: 'black'
          }
        }
      }
    },
  });

  useEffect(() => {
    if (!initialising) {
      const queryString = window.location.search;
      const params = new URLSearchParams(queryString);
      if (params.has('referrer')) {
        setAlignment('register');
        setReferrer(params.get('referrer')!);
        return;
      } 
      if (!params.has('alignment'))
          return;
      const queryParamAlignment = params.get('alignment');
      if (queryParamAlignment !== 'login' && queryParamAlignment !== 'register')
        return;
    }
  }, [initialising])

  useEffect(() => {
    if (!user)
      return;
    dispatch<any>(retrieveCompletedProcesses(user));
    dispatch<any>(retrieveUserChatbots(user, false));
    dispatch<any>(retrieveChatbots(user));
  }, [user]);

  useEffect(() => {
    eventBus.subscribe(SnackbarOpenEventType, (message: string, severity: Color, showUndo: boolean, autoHideDuration?: number, undoFunction?: () => () => Promise<any>) => {
      setSnackbarOpen(true);
      setSnackbarMessage(message);
      setSnackbarSeverity(severity);
      setShowSnackbarUndo(showUndo);
      setSnackbarUndo(undoFunction || null);
      setAutoHideDuration(autoHideDuration || 2000)
    })
    const darkModeLocalStore = localStorage.getItem('darkMode');
    if (!!darkModeLocalStore) {
      dispatch({
        type: 'CHANGE_THEME',
        darkMode: darkModeLocalStore === 'true'
      } as Actions)
    } 
  }, [])

  const toggleDarkMode = async () => {
    if (!user)
      return;
    const appId = await getAppID(user);
    dispatch<any>(changeTheme(!darkMode, appId))
  }

  const [alignment, setAlignment] = React.useState<string | null>('login');

  const handleAlignment = (event: React.MouseEvent<HTMLElement>, newAlignment: string | null) => {
    setAlignment(newAlignment);
  };

  if (initialising) {
    return (
      <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
        <CssBaseline />
        <Box width="100%" height="100vh" display="flex" justifyContent="center" alignItems="center">
          <Box display="flex" flexDirection="column" alignItems="center">
              <LinearProgress style={{ width: '100%', minWidth: '200px' }} />
          </Box>
        </Box>
      </ThemeProvider>
    )
  }

  if (emailVerificationInProgress) {
    return (
      <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
        <CssBaseline />
        <Box display="flex" justifyContent="center" height="100vh" alignItems="center">
          <Box display="flex" flexDirection="column">
            <Lottie 
                isClickToPauseDisabled={true} 
                options={{...defaultOptions, animationData: emailVerificationLottieData}} 
                width={600} 
                height={300}
            />
            <Typography variant="h6" style={{ textAlign: 'center' }}>
                We've sent you an email to verify your account
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="center" marginTop="20px">
              <Button 
                onClick={() => window.location.replace('/login')}
                startIcon={<ArrowBackIosOutlinedIcon />}
                variant="outlined"
              >
                Back to login
              </Button>
            </Box>
          </Box>
        </Box>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
      <CssBaseline />
      <Router>
        <Switch>
          <Route path="/login">
            <Box display="flex" justifyContent="center" height="100vh" marginTop="30vh">
              <Box width="444px">
                <ToggleButtonGroup
                  value={alignment}
                  exclusive
                  onChange={handleAlignment}
                  aria-label="text alignment"
                  style={{ width: '100%', marginBottom: '20px' }}
                >
                  <ToggleButton style={{ width: '50%', marginLeft: '24px', backgroundColor: alignment === 'login' ? 'rgba(25, 118, 210, 0.08)' : '' }} value="login" aria-label="left aligned">
                    Login
                  </ToggleButton>
                  <ToggleButton style={{ width: '50%', marginRight: '24px', backgroundColor: alignment === 'register' ? 'rgba(25, 118, 210, 0.08)' : '' }} value="register" aria-label="centered">
                    Create Account
                  </ToggleButton>
                </ToggleButtonGroup>
                <LoginScreen visible={alignment === 'login'} />
                <RegisterScreen 
                  onSubmit={() => setEmailVerificationInProgress(true)} 
                  visible={alignment === 'register'}
                  referrer={referrer}
                />
              </Box>
            </Box>
          </Route>
          <Route path="/forgot-password">
            <Box
              display="flex"
              width="100%"
              height="100vh"
              justifyContent="center"
              alignItems="center"
            >
                <ForgotPassword onSubmit={() => setEmailVerificationInProgress(true)} />
            </Box>
          </Route>
          <Route path="/reset-password">
            <Box
              display="flex"
              width="100%"
              height="100vh"
              justifyContent="center"
              alignItems="center"
            >
                <ResetPassword />
            </Box>
          </Route>
          <ProtectedRoute path="/app">
              <Router>
                <Navbar 
                  setSidebarOpen={setSidebarOpen} 
                  sidebarOpen={sidebarOpen} 
                  darkMode={darkMode} 
                  toggleDarkMode={toggleDarkMode} 
                />
                <div style={{ display: 'flex' }}>
                  <Sidebar setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} darkMode={darkMode} />
                  <Switch>
                    {/* Define your routes here */}
                    <Route path="/app/upload" exact>
                      <InitialStepper />
                    </Route>
                    <Route path="/app/prompts">
                      <CustomPromptsView onReorder={items => {}} />
                    </Route>
                    <Route path="/app/history">
                      <AnalysisHistory />
                    </Route>
                    <Route path="/app/chat">
                      <PDFChat />
                    </Route>
                    <Route path="/app/chatbot/create">
                      <ChatbotView />
                    </Route>
                    <Route path="/app/chatbot/list">
                      <ChatbotList />
                    </Route>
                    <Route path="/app/chatbot/web">
                      <WebSearchChatbot />
                    </Route>
                    <RegisteredUserRoute path="/app/pricing">
                      <Pricing />
                    </RegisteredUserRoute>
                    <RegisteredUserRoute path="/app/invite">
                      <InviteFriend />
                    </RegisteredUserRoute>
                    <Redirect to="/app/upload" />
                  </Switch>
                </div>
              </Router>
          </ProtectedRoute>
          <Redirect to="/login" />
        </Switch>
      </Router>
      <GenericSnackbar
        open={snackbarOpen}
        setOpen={setSnackbarOpen}
        showUndo={showSnackbarUndo}
        undo={snackbarUndo}
        message={snackbarMessage}
        severity={snackbarSeverity}
        autoHideDuration={autoHideDuration}
      />
    </ThemeProvider>
  );
};

export default App;
