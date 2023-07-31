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
  return ['Upload case study', 'Select pages for case summary', 'Select pages/prompts for customised answering', 'Wait for analysis to complete'];
}

const InitialStepper = () => {
  const classes = useStyles();
  const [activeStep, setActiveStep] = useState(0);
  const [skipped, setSkipped] = useState(new Set<number>());
  const steps = getSteps();
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [caseIdentifier, setCaseIdentifier] = useState('');
  const [prompts, setPrompts] = useState<IPrompt[]>([]);
  const [currentSelectedPrompt, setCurrentSelectedPrompt] = useState(0);
  const [defaultPrompts, setDefaultPrompts] = useState<ISimplePrompt[]>([]);
  const [jobRequests, setJobRequests] = useState<IJobRequest[]>([]);
  const [pageSelections, setPageSelections] = useState<{[key: string]: number[]}>({});
  
  const { loading, analysisContent, selectedPages } = useSelector((state: RootState) => state.pdfViewer);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch({
      type: 'COMPLETE_REFRESH_PDF_VIEWER'
    } as Actions)
    const retrieveDefaultPrompts = async () => {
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
        setDefaultPrompts(parsedLoadedPrompts);

        const customQ = query(
          collection(firestore, 'PROMPTS'),
          where('userId', '==', auth.currentUser!.uid),
          orderBy('order', 'asc')
        )
        const customQuerySnapshot = await getDocs(customQ);
        const customParsedLoadedPrompts = customQuerySnapshot.docs.map(doc => {
            const data = doc.data();
            const date = (data.timeAdded as Timestamp).toDate();
            return {
                id: doc.id,
                timeAddedStr: formatDate(date),
                prompt: data.prompt,
                order: data.order,
            }
        });
        setPrompts(customParsedLoadedPrompts);
      } catch (error) {
        showSnackbar("An error occurred whilst retrieving your custom prompts. Please try again later", 'error', false, 5000);
        console.error(error);
      } finally {
        dispatch({
          type: 'FINISH_RETRIEVE_DEFAULT_PROMPTS'
        } as Actions)
      }
    }
    retrieveDefaultPrompts();
  }, []);

  useEffect(() => {
    const submitJobRequests = async () => {
        await httpsCallable(functions, 'startCaseStudyAnalysis')(jobRequests);
    }
    if (jobRequests?.length !== 0 && jobRequests?.length === 1 + prompts?.length) {
      submitJobRequests();
    }
  }, [jobRequests])

  const handleNext = async () => {
    // let newSkipped = skipped;
    // newSkipped = new Set(newSkipped.values());
    // newSkipped.delete(activeStep);

    if (activeStep === 0 || activeStep === 1) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
    if (activeStep === 1) {
      // dispatch({
      //   type: 'START_RETRIEVE_CUSTOM_PROMPTS'
      // } as Actions)
      // try {
      //   const q = query(
      //     collection(firestore, 'PROMPTS'),
      //     where('userId', '==', auth.currentUser!.uid),
      //     orderBy('order', 'asc')
      //   )
      //   const querySnapshot = await getDocs(q);
      //   const parsedLoadedPrompts = querySnapshot.docs.map(doc => {
      //       const data = doc.data();
      //       const date = (data.timeAdded as Timestamp).toDate();
      //       return {
      //           id: doc.id,
      //           timeAddedStr: formatDate(date),
      //           prompt: data.prompt,
      //           order: data.order,
      //       }
      //   });
      //   setPrompts(parsedLoadedPrompts);
      // } catch (error) {
      //   showSnackbar("An error occurred whilst retrieving your custom prompts. Please try again later", 'error', false, 5000);
      //   console.error(error);
      // } finally {
      //   dispatch({
      //     type: 'FINISH_RETRIEVE_CUSTOM_PROMPTS'
      //   } as Actions)
      // }
    } 
    if (activeStep === 2) {
      if (currentSelectedPrompt < prompts.length - 1) {
        setCurrentSelectedPrompt(prev => prev + 1);
      } else {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
      }
    }
    
    // setSkipped(newSkipped);

    dispatch({
      type: 'REFRESH_PDF_VIEWER'
    } as Actions)
  };

  useEffect(() => {
    if (activeStep !== 2)
      return;
    setPageSelections(prev => {
      const newKey = `${currentSelectedPrompt}`;
      const ret = {...prev};
      ret[newKey] = [...selectedPages];
      return ret;
    })
  }, [currentSelectedPrompt, activeStep, selectedPages]);

  const setFile = (file: File) => {
    setCaseIdentifier(file.name)
    setDroppedFile(file);
    handleNext();
  }

  useEffect(() => {
    const updateJobRequests = async () => {
      try {
        if (!analysisContent)
          return;
        if (activeStep === 1) {
          setJobRequests(prev => [
            ...prev,
            {
              content: analysisContent,
              defaultCaseSummary: true,
              caseIdentifier,
              prompts: defaultPrompts
            }
          ])
        } else if (activeStep === 2) {
          setJobRequests(prev => {
            const currentPrompt = prompts[currentSelectedPrompt];
            return [
              ...prev,
              {
                content: analysisContent,
                defaultCaseSummary: false,
                prompts: [
                  {
                    isolated: true,
                    prompt: currentPrompt.prompt
                  }
                ]
              }
            ]
          })
        }
        dispatch({
          type: 'CONTENT_SELECTED',
          contentToBeAnalysed: null
        } as Actions)
        // await httpsCallable(functions, 'startCaseStudyAnalysis')({
        //     content,
        //     caseIdentifier
        // })
        await handleNext();
      } catch (error) {
        console.error(error);
      } 
    }
    updateJobRequests();
  }, [analysisContent]);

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
                        <ListItem style={{backgroundColor: index === currentSelectedPrompt ? 'rgb(66,66,66)' : 'rgb(48,48,48)'}} key={prompt.id}>
                          <ListItemText 
                            primary={prompt.prompt} 
                            secondary={Object.keys(pageSelections).includes(`${index}`) && pageSelections[index]!.length > 0 ? `Pages ${pageSelections[index]!.join(', ')}` : 'No pages selected'} 
                          />
                          {
                              index < currentSelectedPrompt &&
                              <CheckIcon />
                          }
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