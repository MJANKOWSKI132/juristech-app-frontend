import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { createMuiTheme, CssBaseline, ThemeProvider } from '@material-ui/core';
import * as pdfjs from 'pdfjs-dist';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Upload from './components/Upload';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import { AuthProvider } from './AuthProvider';
import AnalysisHistory from './components/AnalysisHistory';
import CustomPromptsView from './components/CustomPromptsView';
import { eventBus } from './utils/event-bus';
import { Color } from '@material-ui/lab';
import GenericSnackbar from './components/GenericSnackbar';
import { SnackbarOpenEventType } from './utils/event-types';
import InitialStepper from './components/InitialStepper';
import { dark } from '@material-ui/core/styles/createPalette';
import { useSelector } from 'react-redux';
import { RootState } from './reducers';
import { useDispatch } from 'react-redux';
import { changeTheme } from './actions/change-theme.action';
import { auth } from './firebase';
import { Actions } from './types';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const customColors = {
  primary: '#007bff', // Change this to your desired primary color
  secondary: '#f50057', // Change this to your desired secondary color
};

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<Color>('success');
  const [showSnackbarUndo, setShowSnackbarUndo] = useState(false);
  const [snackbarUndo, setSnackbarUndo] = useState<(() => Promise<any>) | null>(null);
  const [autoHideDuration, setAutoHideDuration] = useState(4000);

  const dispatch = useDispatch();

  const { darkMode } = useSelector((state: RootState) => state.theme);

  const darkTheme = createMuiTheme({
    palette: {
      background: {
        paper: '#161A1D',
        default: '#1C2125'
      },
      action: {
        hover: 'rgb(7, 8, 9)'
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
        default: 'FFFFFF'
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
    eventBus.subscribe(SnackbarOpenEventType, (message: string, severity: Color, showUndo: boolean, autoHideDuration?: number, undoFunction?: () => () => Promise<any>) => {
      setSnackbarOpen(true);
      setSnackbarMessage(message);
      setSnackbarSeverity(severity);
      setShowSnackbarUndo(showUndo);
      setSnackbarUndo(undoFunction || null);
      setAutoHideDuration(autoHideDuration || 4000)
    })
    const darkModeLocalStore = localStorage.getItem('darkMode');
    if (!!darkModeLocalStore) {
      dispatch({
        type: 'CHANGE_THEME',
        darkMode: darkModeLocalStore === 'true'
      } as Actions)
    } 
  }, [])

  const toggleDarkMode = () => {
    dispatch<any>(changeTheme(!darkMode, auth.currentUser!.uid))
  }

  return (
    <AuthProvider>
      <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
        <CssBaseline />
        <Router>
          <Switch>
            <Route path="/login">
              <LoginScreen />
            </Route>
            <Route path="/register">
              <RegisterScreen />
            </Route>
            <Route path="/app">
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
                      <Route path="/app/about">
                        <h1>About</h1>
                      </Route>
                      <Route path="/app/contact">
                        <h1>Contact</h1>
                      </Route>
                      <Route path="/app/prompts">
                        <CustomPromptsView onReorder={items => {}} />
                      </Route>
                      <Route path="/app/history">
                        <AnalysisHistory />
                      </Route>
                      <Redirect to="/app/upload" />
                    </Switch>
                  </div>
                </Router>
            </Route>
            <Redirect to="/register" />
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
    </AuthProvider>
  );
};

export default App;
