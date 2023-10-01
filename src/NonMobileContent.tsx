import React from 'react'
import { AuthProvider } from './AuthProvider'
import store from './store/store'
import App from './App'
import { Provider } from 'react-redux';

const NonMobileContent = () => {
  return (
    <AuthProvider>
        <Provider store={store}>
            <App />
        </Provider>
    </AuthProvider>
  )
}

export default NonMobileContent