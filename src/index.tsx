import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import './index.css';
import { Provider } from 'react-redux';
import store from './store/store';
import { DarkModeProvider } from './DarkModeContextProvider';

ReactDOM.render(
    <Provider store={store}>
        <DarkModeProvider>
            <App />
        </DarkModeProvider>
    </Provider>, 
    document.getElementById('root')
);