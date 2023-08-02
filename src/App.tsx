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

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const App = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<Color>('success');
  const [showSnackbarUndo, setShowSnackbarUndo] = useState(false);
  const [snackbarUndo, setSnackbarUndo] = useState<(() => Promise<any>) | null>(null);
  const [autoHideDuration, setAutoHideDuration] = useState(4000);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const theme = createMuiTheme({
    palette: {
      type: darkMode ? 'dark' : 'light',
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
  }, [])

  return (
    <AuthProvider>
      <ThemeProvider theme={theme}>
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
