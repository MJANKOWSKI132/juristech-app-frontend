import React, { useState, useEffect } from 'react';
import { makeStyles, Theme, createStyles } from '@material-ui/core/styles';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import Upload from './Upload';
import { Backdrop, Box, Button, CircularProgress, Grid, IconButton, LinearProgress, List, ListItem, ListItemText, Tooltip, Typography } from '@material-ui/core';
// import { Document, Page, pdfjs } from 'react-pdf';
import PdfViewer from './PdfViewer';
import Lottie from 'react-lottie';
import { defaultOptions } from '../utils/default-lottie-options';
import aiBasedIntelligenceLottie from '../lottie/ai-based-intelligence.json';
import { httpsCallable } from 'firebase/functions';
import { auth, firestore, functions } from '../firebase';
import { Timestamp, addDoc, collection, doc, getDocs, orderBy, query, updateDoc, where } from 'firebase/firestore';
import formatDate from '../utils/format-date';
import showSnackbar from '../utils/show-snackbar';
import { IPrompt } from '../models/prompt';
import CheckIcon from '@material-ui/icons/Check';
import { IJobRequest, ISimplePrompt } from '../models/job-request';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { useDispatch } from 'react-redux';
import { Actions } from '../types';
import CustomDialog from './CustomDialog';
import ArrowBackIosOutlinedIcon from '@material-ui/icons/ArrowBackIosOutlined';
import ArrowForwardIosOutlinedIcon from '@material-ui/icons/ArrowForwardIosOutlined';
import ConditionalTooltip from './ConditionalTooltip';
import ImportExportOutlinedIcon from '@material-ui/icons/ImportExportOutlined';
import { User } from 'firebase/auth';
import { retrieveCustomPrompts } from '../actions/retrieve-custom-prompts.action';
import { AddOutlined, EditOutlined } from '@material-ui/icons';
import FormDialog from './FormDialog';
import { addCustomPrompt } from '../actions/add-custom-prompt.action';
import { editCustomPrompt } from '../actions/edit-custom-prompt.action';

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
    listItemHover: {
      '&:hover': {
        backgroundColor: `${theme.palette.action.hover} !important`,
        opacity: 0.8,
        transition: '0.4s'
      },
      borderBottom: `1px solid ${theme.palette.grey[500]}`,
    },
    submitButton: {
      '&:hover': {
          transition: '0.2s',
          opacity: 0.8,
          scale: 1.1
      }
    }
  }),
);

const STEPS = ['Upload case study', 'Select pages for default case summary', 'Select pages/prompts for customised answering', 'Wait for analysis to complete'];

const InitialStepper = () => {
  const classes = useStyles();
  const [activeStep, setActiveStep] = useState(0);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [currentSelectedPrompt, setCurrentSelectedPrompt] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const [modalProceedText, setModalProceedText] = useState('');
  const [onProceed, setOnProceed] = useState<(() => Promise<void>) | null>(null);
  const [modalTitle, setModalTitle] = useState('');
  const [onCancel, setOnCancel] = useState<(() => void) | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [formDialogModalOpen, setFormDialogModalOpen] = useState(false);
  const [formDialogModalTitle, setFormDialogModalTitle] = useState('');
  const [formDialogModalContent, setFormDialogModalContent] = useState('');
  const [formDialogModalHasError, setFormDialogModalHasError] = useState(false);
  const [formDialogModalHelperText, setFormDialogModalHelperText] = useState('');
  const [formDialogModalInitialValue, setFormDialogModalInitialValue] = useState('');
  const [formDialogModalProceedText, setFormDialogModalProceedText] = useState('');

  const [addCustomPromptMode, setAddCustomPromptMode] = useState(false);
  const [editCustomPromptMode, setEditCustomPromptMode] = useState(false);

  function getSteps() {
    return STEPS;
  }

  const { 
      loading, 
      pageToSelectionMap, 
      activeStep: currActiveStep,
      caseStudySubmissionInProgress
  } = useSelector((state: RootState) => state.pdfViewer);

  const {
    loading: customPromptsLoading
  } = useSelector((state: RootState) => state.prompts)

  const {
    customUserPrompts: prompts
  } = useSelector((state: RootState) => state.prompts);

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch({
      type: 'COMPLETE_REFRESH_PDF_VIEWER'
    } as Actions)
    return () => {
      dispatch({
        type: 'COMPLETE_REFRESH_PDF_VIEWER'
      } as Actions)
    }
  }, []);

  useEffect(() => {
    if (!currentUser || !!prompts)
      return;
    dispatch<any>(retrieveCustomPrompts(currentUser));
  }, [currentUser]) 

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async user => {
        if (!user)
            return;
        setCurrentUser(user);
    })
    return unsubscribe;
  })

  const submitJobRequests = async () => {
    dispatch({
      type: 'SUBMIT_CASE_STUDY_JOB_INITIATE'
    } as Actions)
    let jobRequests = [] as IJobRequest[];
    try {
      jobRequests.push({
        content: pageToSelectionMap[0].selectedContent,
        defaultCaseSummary: true,
        prompts: []
      } as IJobRequest)
      if (prompts) {
        for (let i = 1; i <= prompts.length; ++i) {
          if (!pageToSelectionMap[i] || !pageToSelectionMap[i].selectedPages || pageToSelectionMap[i].selectedPages.length === 0)
            continue;
          jobRequests.push({
            content: pageToSelectionMap[i].selectedContent,
            defaultCaseSummary: false,
            prompts: [{
              isolated: true,
              prompt: prompts[i - 1].prompt
            }]
          } as IJobRequest)
        }
      }
    } catch (error) {
      showSnackbar("An error occurred whilst retrieving your custom prompts. Please try again later", 'error', false, 5000);
      return;
    }

    try {
      const res = await  httpsCallable(functions, 'startCaseStudyAnalysis')(jobRequests);
      dispatch({
        type: 'SUBMIT_CASE_STUDY_JOB_SUCCESS'
      } as Actions)
      dispatch({
        type: 'START_CASE_STUDY_ANALYSIS',
        caseIdentifier: (res.data as any).caseIdentifier
      } as Actions)
    } catch (error) {
      showSnackbar("An error occurred whilst submitting your case study for analysis", 'error', false, 5000);
      dispatch({
        type: 'SUBMIT_CASE_STUDY_JOB_FAILURE'
      } as Actions)
    }
  }

  useEffect(() => {
    if (currActiveStep === 0) {
      setActiveStep(0);
    } else if (currActiveStep === 1) {
      setActiveStep(1)
    } else if (currActiveStep === 2) {
      if (pageToSelectionMap[0].selectedPages.length === 0) {
        setModalContent("You must select pages for the default case summary");
        setModalTitle("Page selection required");
        setModalProceedText("OK");
        setOnProceed(() => {
          return async () => {
            setModalOpen(false);
          }
        });
        setModalOpen(true);
        dispatch({
          type: 'CHANGE_ACTIVE_STEP',
          activeStep: 1
        } as Actions)
        dispatch({
          type: 'CHANGE_INDEX',
          index: 0
        } as Actions)
        return;
      }
      setActiveStep(2);
    } else if (currActiveStep === 3) {
      let anyPromptsEmpty = false;
      if (prompts) {
        for (let i = 1; i <= prompts.length; ++i) {
          if (!pageToSelectionMap[i] || !pageToSelectionMap[i].selectedPages || pageToSelectionMap[i].selectedPages.length === 0) {
            anyPromptsEmpty = true;
            break;
          }
        }
      }
      if (!anyPromptsEmpty) {
        dispatch({
          type: "CHANGE_ACTIVE_STEP",
          activeStep: 4
        } as Actions)
        setActiveStep(3)
        submitJobRequests();
      } else {
        setModalContent("You haven't selected pages for some prompts, if you proceed these prompts will be ignored");
        setModalTitle("Confirmation required");
        setModalProceedText("Proceed");
        setOnProceed(() => {
          return async () => {
              setModalOpen(false);
              dispatch({
                type: "CHANGE_ACTIVE_STEP",
                activeStep: 4
              } as Actions)
              setActiveStep(3)
              await submitJobRequests();
          }
        });
        setOnCancel(() => {
            return () => {
              dispatch({
                type: 'CHANGE_ACTIVE_STEP',
                activeStep: 2
              } as Actions)
              setModalOpen(false);
            };
        });
        setModalOpen(true);
      }
    }
  }, [currActiveStep])

  const setFile = (file: File) => {
    setDroppedFile(file);
    dispatch({
      type: 'CHANGE_INDEX',
      index: 0
    } as Actions)
    dispatch({
      type: 'CHANGE_ACTIVE_STEP',
      activeStep: 1
    } as Actions)
  }

  const getSubmitButtonText = () => {
    if (activeStep === 1) {
      return "Next";
    } 
    return "Finish"
  }

  const handleBack = () => {
    if ((activeStep !== 1 && activeStep !== 2))
      return;
    if (activeStep === 1) {
      let anyPagesSelected = false;
      if (prompts) {
        for (let i = 0; i <= prompts.length; ++i) {
          if (pageToSelectionMap[i] && pageToSelectionMap[i].selectedPages && pageToSelectionMap[i].selectedPages.length !== 0) {
            anyPagesSelected = true;
            break;
          }
        }
      } 
      if (!anyPagesSelected) {
        dispatch({
          type: 'COMPLETE_REFRESH_PDF_VIEWER'
        } as Actions)
        return;
      }
      setModalContent("Going back will mean you lose all of your progress with your current case study. Are you sure you want to proceed?");
      setModalTitle("Confirmation required");
      setModalProceedText("Go back");
      setOnProceed(() => {
        return async () => {
            dispatch({
              type: 'COMPLETE_REFRESH_PDF_VIEWER'
            } as Actions)
            setModalOpen(false);
        }
      });
      setOnCancel(() => {
          return () => {
            setModalOpen(false);
          };
      });
      setModalOpen(true);
      return;
    }
    if (activeStep === 2) {
      dispatch({
        type: 'CHANGE_INDEX',
        index: 0
      } as Actions)
      dispatch({
        type: 'CHANGE_ACTIVE_STEP',
        activeStep: 1
      } as Actions)
      return;
    }
  };

  const handleForward = () => {
    if (activeStep !== 1 && activeStep !== 2)
      return;
    if (activeStep === 1) {
      dispatch({
        type: 'CHANGE_INDEX',
        index: 1
      } as Actions)
      dispatch({
        type: 'CHANGE_ACTIVE_STEP',
        activeStep: currActiveStep + 1
      } as Actions)
      return;
    }
    if (activeStep === 2) {
      dispatch({
        type: 'CHANGE_ACTIVE_STEP',
        activeStep: currActiveStep + 1
      } as Actions)
    }
  };

  if (caseStudySubmissionInProgress) {
    return (
        <Backdrop className={classes.backdrop} open={caseStudySubmissionInProgress}>
          <div style={{ width: '100%', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography variant="h5" style={{ textAlign: 'center' }}>
                  Submitting case study for analysis...
                </Typography>
                <LinearProgress style={{ width: '100%', minWidth: '200px' }} />
            </div>
          </div>
        </Backdrop>
    );
  }

  const applyPageSelectionToAll = () => {
    dispatch({
      type: 'APPLY_PAGE_SELECTION_TO_ALL',
      customPromptIndex: currentSelectedPrompt,
      numCustomPrompts: prompts?.length || 0
    } as Actions)
  };

  const proceedWithPrompt = async (prompt: string) => {
    if (!prompt || prompt.trim() === "") {
        setFormDialogModalHasError(true);
        setFormDialogModalHelperText("Prompt cannot be empty")
        return;
    }
    if (editCustomPromptMode) {
      setFormDialogModalOpen(false);
      await editPrompt(prompt)
      setFormDialogModalOpen(false);
      setAddCustomPromptMode(false);
      setEditCustomPromptMode(false);
      return;
    }
    if (addCustomPromptMode) {
      setFormDialogModalOpen(false);
      await addPrompt(prompt)
      setFormDialogModalOpen(false);
      setAddCustomPromptMode(false);
      setEditCustomPromptMode(false);
    }
  }

  const initiatePromptModalEdit = (prompt: IPrompt) => {
    setAddCustomPromptMode(false);
    setEditCustomPromptMode(true);
    setFormDialogModalContent('Modify existing prompt');
    setFormDialogModalTitle('Edit prompt')
    setFormDialogModalProceedText('Submit');
    setFormDialogModalInitialValue(prompt.prompt);
    setFormDialogModalHasError(false);
    setFormDialogModalOpen(true);
  }

  const initiateCustomPromptAdd = () => {
    setAddCustomPromptMode(true);
    setEditCustomPromptMode(false);
    setFormDialogModalContent('Add new custom prompt');
    setFormDialogModalTitle('Add')
    setFormDialogModalProceedText('Submit');
    setFormDialogModalInitialValue('');
    setFormDialogModalHasError(false);
    setFormDialogModalOpen(true);
  }

  const editPrompt = async (newPromptStr: string) => {
    if (!currentUser)
        return;
    setFormDialogModalOpen(false);
    dispatch<any>(editCustomPrompt(prompts![currentSelectedPrompt].id, newPromptStr));
    setFormDialogModalOpen(false);
  }

  const addPrompt = async (prompt: string) => {
    if (!currentUser)
        return;
    setFormDialogModalOpen(false);
    dispatch<any>(addCustomPrompt(prompts, currentUser.uid, prompt));
    setFormDialogModalOpen(false);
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
                    (prompts || ([] as IPrompt[])).map((prompt, index) => {
                      return (
                        <ListItem onClick={() => {
                          dispatch({
                            type: 'CHANGE_INDEX',
                            index: index + 1
                          } as Actions)
                          setCurrentSelectedPrompt(index);
                        }} 
                        button 
                        selected={index === currentSelectedPrompt}
                        className={classes.listItemHover}
                        key={prompt.id}
                        onDoubleClick={() => initiatePromptModalEdit(prompt)}
                      >
                          <ListItemText 
                            primary={prompt.prompt} 
                            secondary={pageToSelectionMap[index + 1]?.selectedPages?.length > 0 ? `Pages ${pageToSelectionMap[index + 1]!.selectedPages.sort((a, b) => a - b)!.join(', ')}` : 'No pages selected'} 
                          />
                          <IconButton edge="end" aria-label="apply" onClick={() => initiatePromptModalEdit(prompt)}>
                            <Tooltip title="Edit prompt">
                                <EditOutlined />
                            </Tooltip>
                          </IconButton>
                          {
                            index === currentSelectedPrompt && pageToSelectionMap[index + 1]?.selectedPages?.length > 0 &&
                            <IconButton edge="end" aria-label="apply" onClick={applyPageSelectionToAll}>
                              <Tooltip title="Apply page selection to all">
                                  <ImportExportOutlinedIcon />
                              </Tooltip>
                            </IconButton>
                          }
                        </ListItem>
                      )
                    })
                  }
                  <Box width="100%" display="flex" justifyContent="center" alignItems="center" marginTop="10px">
                    <Button 
                        variant="contained" 
                        onClick={initiateCustomPromptAdd}
                        startIcon={<AddOutlined />}
                        color="primary"
                    >
                        Add custom prompt
                    </Button>
                  </Box>
              </List>
            </Grid>
          }

          <Grid item xs={activeStep === 1 ? 12 : 9}>
              <PdfViewer 
                file={droppedFile!} 
                prefixWord={activeStep === 1 ? 'Analyse' : 'Use'}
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
          {getSteps().map((label, index) => {
            const stepProps: { completed?: boolean } = {};
            const labelProps: { optional?: React.ReactNode, error?: boolean } = {};
            if (index === 2 && !prompts) {
              labelProps.optional = (
                <Typography variant="caption" color="error">
                  No custom prompts added
                </Typography>
              )
              labelProps.error = true;
            }
            return (
              <Step key={label} {...stepProps} style={{ display: 'flex' }}>
                {
                  (index === 1 || index === 2) && (activeStep === index) &&
                  <ConditionalTooltip title='Previous step' condition={activeStep === 1 || activeStep === 2}>
                    <IconButton
                      onClick={handleBack}
                      style={{ fontSize: '20px' }}
                    >
                      <ArrowBackIosOutlinedIcon />
                    </IconButton>
                  </ConditionalTooltip>
                }
                <StepLabel {...labelProps}>{label}</StepLabel>
                {
                  (index === 1 || index === 2) && (activeStep === index) &&
                  <ConditionalTooltip title={activeStep === 1 ? 'Next step' : 'Finish'} condition={activeStep === 1 || activeStep === 2}>
                    <IconButton
                      onClick={handleForward}
                    >
                      <ArrowForwardIosOutlinedIcon  />
                    </IconButton>
                  </ConditionalTooltip>
                }
              </Step>
            );
          })}
        </Stepper>
      </Box>
      {
        (activeStep === 1 || activeStep === 2) &&
        <Box style={{
          fontSize: '15px', 
          position: 'absolute',
          bottom: '80px',
          right: '40px',
        }}>
          <Button 
            onClick={handleBack} 
            variant="contained" 
            style={{
                marginRight: '10px'
            }}
            startIcon={<ArrowBackIosOutlinedIcon />}
            className={classes.submitButton}
            color="secondary"
          >
            Back
          </Button>
          <Button 
            onClick={handleForward} 
            variant="contained" 
            className={classes.submitButton}
            endIcon={<ArrowForwardIosOutlinedIcon />}
            color="primary"
          >
            {getSubmitButtonText()}
          </Button>
        </Box>
      }
      <CustomDialog 
          open={modalOpen} 
          content={modalContent} 
          title={modalTitle} 
          setOpen={setModalOpen}
          onCancel={onCancel}
          proceedText={modalProceedText}
          onProceed={async () => {
              if (onProceed)
                  await onProceed();
          }}
      />
      <FormDialog
          open={formDialogModalOpen}
          setOpen={setFormDialogModalOpen}
          title={formDialogModalTitle}
          content={formDialogModalContent}
          handleProceed={proceedWithPrompt}
          handleCancel={() => setFormDialogModalOpen(false)}
          hasError={formDialogModalHasError}
          setHasError={setFormDialogModalHasError}
          helperText={formDialogModalHelperText}
          setHelperText={setFormDialogModalHelperText}
          proceedText={formDialogModalProceedText}
          cancelText='Cancel'
          contentPlaceholder='prompt'
          initialValue={formDialogModalInitialValue}
      />
      {
        (loading || customPromptsLoading) &&
        <Backdrop className={classes.backdrop} open={loading}>
            <CircularProgress color="inherit" />
        </Backdrop>
      }
    </div>
  );
}

export default InitialStepper;