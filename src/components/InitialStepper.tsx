import React, { useState, useEffect } from 'react';
import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import Upload from './Upload';
import { Backdrop, Box, CircularProgress, Grid, IconButton, LinearProgress, List, ListItem, ListItemText, Typography } from '@material-ui/core';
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
import CheckIcon from '@material-ui/icons/Check';
import { IJobRequest, ISimplePrompt } from '../models/job-request';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { useDispatch } from 'react-redux';
import { Actions } from '../types';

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
  return ['Upload case study', 'Select pages for default case summary', 'Select pages/prompts for customised answering', 'Wait for analysis to complete'];
}

const InitialStepper = () => {
  const classes = useStyles();
  const [activeStep, setActiveStep] = useState(0);
  const steps = getSteps();
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [prompts, setPrompts] = useState<IPrompt[]>([]);
  const [currentSelectedPrompt, setCurrentSelectedPrompt] = useState(0);

  const { loading, pageToSelectionMap, currentSelectedIndex } = useSelector((state: RootState) => state.pdfViewer);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch({
      type: 'COMPLETE_REFRESH_PDF_VIEWER'
    } as Actions)
  }, []);

  const submitJobRequests = async () => {
    dispatch({
      type: 'START_RETRIEVE_DEFAULT_PROMPTS'
    } as Actions)
    try {
      const q = query(
        collection(firestore, 'PROMPTS'),
        where('default', '==', true),
        orderBy('order', 'asc')
      )
      let querySnapshot = await getDocs(q);
      let parsedLoadedPrompts = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          prompt: data.prompt as string,
          isolated: data.isolated as boolean
        }
      });

      let jobRequests = [] as IJobRequest[];
      jobRequests.push({
        content: pageToSelectionMap[0].selectedContent,
        caseIdentifier: droppedFile!.name,
        defaultCaseSummary: true,
        prompts: parsedLoadedPrompts
      } as IJobRequest)
      for (let i = 1; i <= prompts.length; ++i) {
        jobRequests.push({
          content: pageToSelectionMap[i].selectedContent,
          caseIdentifier: droppedFile!.name,
          defaultCaseSummary: false,
          prompts: [{
            isolated: true,
            prompt: prompts[i - 1].prompt
          }]
        } as IJobRequest)
      }

      await httpsCallable(functions, 'startCaseStudyAnalysis')(jobRequests);
      dispatch({
        type: 'START_CASE_STUDY_ANALYSIS',
        caseIdentifier: jobRequests[0].caseIdentifier
      } as Actions)
    } catch (error) {
      showSnackbar("An error occurred whilst retrieving your custom prompts. Please try again later", 'error', false, 5000);
      console.error(error);
    } finally {
      dispatch({
        type: 'FINISH_RETRIEVE_DEFAULT_PROMPTS'
      } as Actions)
    }
  }

  const retrieveCustomPrompts = async () => {
    dispatch({
      type: 'START_RETRIEVE_CUSTOM_PROMPTS'
    } as Actions)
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
      setPrompts(parsedLoadedPrompts);
    } catch (error) {
      showSnackbar("An error occurred whilst retrieving your custom prompts. Please try again later", 'error', false, 5000);
      console.error(error);
    } finally {
      dispatch({
        type: 'FINISH_RETRIEVE_CUSTOM_PROMPTS'
      } as Actions)
    }
  }

  useEffect(() => {
    if (currentSelectedIndex === -1)
      return;
    console.log('activeStep: ', activeStep);
    console.log('currentSelectedIndex: ', currentSelectedIndex)
    if (activeStep === 0) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    } else if (activeStep === 1) {
      retrieveCustomPrompts().then(() => {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
      })
    } else if (activeStep === 2) {
      setCurrentSelectedPrompt(currentSelectedIndex)
    }
  }, [currentSelectedIndex])

  const setFile = (file: File) => {
    setDroppedFile(file);
    dispatch({
      type: 'CHANGE_INDEX',
      index: 0
    } as Actions)
  }

  const getSubmitButtonText = () => {
    if (activeStep === 1 || (activeStep === 2 && currentSelectedPrompt !== prompts.length - 1)) {
      return "Next";
    }
    return "Finish";
  }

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
                    prompts.map((prompt, index) => {
                      return (
                        <ListItem onClick={() => {
                          dispatch({
                            type: 'CHANGE_INDEX',
                            index: index + 1
                          } as Actions)
                          setCurrentSelectedPrompt(index);
                        }} button style={{backgroundColor: index === currentSelectedPrompt ? 'rgb(66,66,66)' : 'rgb(48,48,48)'}} key={prompt.id}>
                          <ListItemText 
                            primary={prompt.prompt} 
                            secondary={pageToSelectionMap[currentSelectedIndex]?.selectedPages?.length > 0 ? `Pages ${pageToSelectionMap[currentSelectedIndex]!.selectedPages!.join(', ')}` : 'No pages selected'} 
                          />
                        </ListItem>
                      )
                    })
                  }
              </List>
            </Grid>
          }

          <Grid item xs={activeStep === 1 ? 12 : 9}>
              <PdfViewer 
                file={droppedFile} 
                prefixWord={activeStep === 1 ? 'Analyse' : 'Use'}
                submitButtonText={getSubmitButtonText()}
              />
          </Grid>
        </Grid>
      }
      {
        activeStep === 3 &&
        <div style={{width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}>
            {
              !loading &&
              <>
                <div className={classes.lottieContainer}>
                  <Lottie isClickToPauseDisabled={true} options={{...defaultOptions, animationData: aiBasedIntelligenceLottie}} />
                </div>
                <div style={{width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '20px'}}>
                    <Typography variant="h6">
                        We're working on analysing your case study! Stick around and you'll get notified when it's complete
                    </Typography>
                </div>
              </>
            }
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