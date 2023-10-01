import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import Typography from '@material-ui/core/Typography';
import { defaultOptions } from './utils/default-lottie-options.ts';
import Lottie from 'react-lottie';
import { Box, LinearProgress } from '@material-ui/core';
import desktopWebData from './lottie/desktop-web.json';

const isMobile = /iPhone|iPad|iPod|Android|webOS|BlackBerry|Windows Phone/i.test(navigator.userAgent);

const LazyNonMobileContent = lazy(() => import('./NonMobileContent.tsx'));

ReactDOM.render(
  <React.StrictMode>
    {isMobile ? (
        <Box display='flex' alignItems='center' justifyContent='center' height='100vh' flexDirection='column' width='100vw'>
            <Box display='flex' flexDirection='column'>
                <Lottie 
                    isClickToPauseDisabled={true} 
                    options={{...defaultOptions, animationData: desktopWebData}} 
                    height={200}
                    width={300}
                />
                <Typography style={{ textAlign: 'center', width: '300px', marginTop: '50px' }}>Due to the nature of JurisTech, we currently don't support a mobile version of our app. Use JurisTech on desktop web for the best experience.</Typography>
            </Box>
        </Box>
    ) : (
        // Render the non-mobile content lazily
        <Suspense fallback={
            <Box width="100%" height="100vh" display="flex" justifyContent="center" alignItems="center">
                <Box display="flex" flexDirection="column" alignItems="center">
                    <LinearProgress style={{ width: '100%', minWidth: '200px' }} />
                </Box>
            </Box>
        }>
            <LazyNonMobileContent />
        </Suspense>
    )}
  </React.StrictMode>,
  document.getElementById('root')
);