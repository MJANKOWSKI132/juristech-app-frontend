import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { createMuiTheme, CssBaseline, ThemeProvider } from '@material-ui/core';
import * as pdfjs from 'pdfjs-dist';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Upload from './components/Upload';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import { AuthProvider } from './AuthProvider';
import CasePromptsView from './components/CasePromptView';
import AnalysisHistory from './components/AnalysisHistory';
import CustomPromptsView from './components/DraggableList';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const App = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const theme = createMuiTheme({
    palette: {
      type: darkMode ? 'dark' : 'light',
    },
  });
  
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
                        <Upload />
                      </Route>
                      <Route path="/app/about">
                        <h1>About</h1>
                      </Route>
                      <Route path="/app/contact">
                        <h1>Contact</h1>
                      </Route>
                      <Route path="/app/prompts">
                        <CustomPromptsView onReorder={items => console.log(items)} />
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
      </ThemeProvider>
    </AuthProvider>
  );
};

export default App;
