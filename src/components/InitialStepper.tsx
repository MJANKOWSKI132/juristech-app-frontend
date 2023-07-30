import React, { useState } from 'react';
import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import Upload from './Upload';
import { Backdrop, Box, CircularProgress, LinearProgress, Typography } from '@material-ui/core';
// import { Document, Page, pdfjs } from 'react-pdf';
import PdfViewer from './PdfViewer';
import Lottie from 'react-lottie';
import { defaultOptions } from '../utils/default-lottie-options';
import aiBasedIntelligenceLottie from '../lottie/ai-based-intelligence.json';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    root: {
      width: '100%',
      height: 'calc(100vh - 55px)',
      display: 'flex',
      justifyContent: 'space-between',
      flexDirection: 'column',
      alignItems: 'center'
    },
    button: {
      marginRight: theme.spacing(1),
    },
    instructions: {
      marginTop: theme.spacing(1),
      marginBottom: theme.spacing(1),
    },
    lottieContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden', // Add overflow: hidden to prevent animation cutoff
    },
    backdrop: {
      zIndex: theme.zIndex.drawer + 1,
      color: '#fff',
    },
  }),
);

function getSteps() {
  return ['Upload case study', 'Select pages/prompts for analysis', 'Wait for analysis to complete'];
}

const InitialStepper = () => {
  const classes = useStyles();
  const [activeStep, setActiveStep] = useState(0);
  const [skipped, setSkipped] = useState(new Set<number>());
  const steps = getSteps();
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    let newSkipped = skipped;
    newSkipped = new Set(newSkipped.values());
    newSkipped.delete(activeStep);

    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped(newSkipped);
  };

  const setFile = (file: File) => {
    setDroppedFile(file);
    handleNext();
  }

  const setAnalysisContent = async (content: string, caseIdentifier: string) => {
    setLoading(true);
    try {
      await httpsCallable(functions, 'startCaseStudyAnalysis')({
          content,
          caseIdentifier
      })
      handleNext();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleReset = () => {
    setActiveStep(0);
  };

  // if (loading) {
  //   return (
  //     <div style={{ width: '100%', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
  //       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
  //         <Typography variant="h4" style={{ textAlign: 'center' }}>
  //           Loading...
  //         </Typography>
  //         <LinearProgress style={{ width: '100%', minWidth: '200px' }} />
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className={classes.root}>
      {
        activeStep === 0 &&
        <Upload setFile={setFile} />
      }
      {
        activeStep === 1 && droppedFile &&
        <PdfViewer setLoading={setLoading} file={droppedFile!} setAnalysisContent={setAnalysisContent} />
      }
      {
        activeStep === 2 &&
        <div style={{width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}>
            <div className={classes.lottieContainer}>
              <Lottie isClickToPauseDisabled={true} options={{...defaultOptions, animationData: aiBasedIntelligenceLottie}} />
            </div>
            <div style={{width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '20px'}}>
                <Typography variant="h6">
                    We're working on analysing your case study! Stick around and you'll get notified when it's complete
                </Typography>
            </div>
        </div>
      }
      <Box width="100%" flexGrow={1}>
        <Stepper activeStep={activeStep}>
          {steps.map((label, index) => {
            const stepProps: { completed?: boolean } = {};
            const labelProps: { optional?: React.ReactNode } = {};
            return (
              <Step key={label} {...stepProps}>
                <StepLabel {...labelProps}>{label}</StepLabel>
              </Step>
            );
          })}
        </Stepper>
      </Box>
      {
        loading &&
        <Backdrop className={classes.backdrop} open={loading}>
            <CircularProgress color="inherit" />
        </Backdrop>
      }
    </div>
  );
}

export default InitialStepper;