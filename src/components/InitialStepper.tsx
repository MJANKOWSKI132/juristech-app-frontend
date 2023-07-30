import React, { useState } from 'react';
import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import Upload from './Upload';
import { Backdrop, Box, CircularProgress, Grid, LinearProgress, List, ListItem, ListItemText, Typography } from '@material-ui/core';
// import { Document, Page, pdfjs } from 'react-pdf';
import PdfViewer from './PdfViewer';
import Lottie from 'react-lottie';
import { defaultOptions } from '../utils/default-lottie-options';
import aiBasedIntelligenceLottie from '../lottie/ai-based-intelligence.json';
import { httpsCallable } from 'firebase/functions';
import { auth, firestore, functions } from '../firebase';
import { Timestamp, collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import formatDate from '../utils/format-date';
import showSnackbar from '../utils/show-snackbar';
import { IPrompt } from '../models/prompt';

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
    }
  }),
);

function getSteps() {
  return ['Upload case study', 'Select pages for case summary', 'Select pages/prompts for customised answering', 'Wait for analysis to complete'];
}

const InitialStepper = () => {
  const classes = useStyles();
  const [activeStep, setActiveStep] = useState(0);
  const [skipped, setSkipped] = useState(new Set<number>());
  const steps = getSteps();
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [defaultContentAnalysis, setDefaultContentAnalysis] = useState('');
  const [caseIdentifier, setCaseIdentifier] = useState('');
  const [numWordsSelected, setNumWordsSelected] = useState(0);
  const [numTokensSelected, setNumTokensSelected] = useState(0);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [prompts, setPrompts] = useState<IPrompt[]>([]);

  const handleNext = async () => {
    let newSkipped = skipped;
    newSkipped = new Set(newSkipped.values());
    newSkipped.delete(activeStep);

    if (activeStep === 1) {
      setLoading(true);
      try {
        const q = query(
          collection(firestore, 'PROMPTS'),
          where('userId', '==', auth.currentUser!.uid),
          orderBy('order', 'asc')
        )
        const querySnapshot = await getDocs(q);
        const parsedLoadedPrompts = querySnapshot.docs.map(doc => {
            const data = doc.data();
            const date = (data.timeAdded as Timestamp).toDate();
            return {
                id: doc.id,
                timeAddedStr: formatDate(date),
                prompt: data.prompt,
                order: data.order,
            }
        });
        console.log(parsedLoadedPrompts);
        setPrompts(parsedLoadedPrompts);
      } catch (error) {
        showSnackbar("An error occurred whilst retrieving your custom prompts. Please try again later", 'error', false, 5000);
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped(newSkipped);

    setNumTokensSelected(0);
    setNumWordsSelected(0);
    setSelectedPages([]);
  };

  const setFile = (file: File) => {
    setDroppedFile(file);
    handleNext();
  }

  const setAnalysisContent = async (content: string, caseIdentifier: string) => {
    setLoading(true);
    try {
      setDefaultContentAnalysis(content);
      setCaseIdentifier(caseIdentifier);
      // await httpsCallable(functions, 'startCaseStudyAnalysis')({
      //     content,
      //     caseIdentifier
      // })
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
        (activeStep === 1 || activeStep === 2) && droppedFile &&
        <Grid container>
          {
            activeStep === 2 &&
            <Grid item xs={3}>
              <List>
                  {
                    prompts.map(prompt => {
                      return (
                        <ListItem button key={prompt.id}>
                          <ListItemText primary={prompt.prompt} secondary={prompt.timeAddedStr} />
                        </ListItem>
                      )
                    })
                  }
              </List>
            </Grid>
          }

          <Grid item xs={activeStep === 1 ? 12 : 9}>
              <PdfViewer 
                setLoading={setLoading} 
                file={droppedFile} 
                setAnalysisContent={setAnalysisContent} 
                numWordsSelected={numWordsSelected}
                numTokensSelected={numTokensSelected}
                setNumWordsSelected={setNumWordsSelected}
                setNumTokensSelected={setNumTokensSelected}
                selectedPages={selectedPages}
                setSelectedPages={setSelectedPages}
                prefixWord={activeStep === 1 ? 'Analyse' : 'Use'}
              />
          </Grid>
        </Grid>
      }
      {
        activeStep === 3 &&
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