import React, { useState, useEffect } from 'react';
import { makeStyles, Theme, createStyles, darken, lighten } from '@material-ui/core/styles';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import Upload from './Upload';
import { Backdrop, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Grid, IconButton, InputAdornment, LinearProgress, List, ListItem, ListItemText, StepButton, TextField, Tooltip, Typography } from '@material-ui/core';
// import { Document, Page, pdfjs } from 'react-pdf';
import PdfViewer from './PdfViewer';
import Lottie from 'react-lottie';
import { defaultOptions } from '../utils/default-lottie-options';
import aiBasedIntelligenceLottie from '../lottie/ai-based-intelligence.json';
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
import { AddOutlined, DeleteOutlineOutlined, EditOutlined } from '@material-ui/icons';
import FormDialog from './FormDialog';
import { addCustomPrompt } from '../actions/add-custom-prompt.action';
import { editCustomPrompt } from '../actions/edit-custom-prompt.action';
import SettingsOutlinedIcon from '@material-ui/icons/SettingsOutlined';
import { DragDropContext, Draggable, DropResult, Droppable } from 'react-beautiful-dnd';
import { generateRandomKey } from '../utils/generate-random-key';
import { useAuth } from '../AuthProvider';
import * as FingerprintJS from '@fingerprintjs/fingerprintjs';      
import getAppID from '../utils/get-app-id';
import InfoText from './InfoText';
import { retrieveCompletedProcesses } from '../actions/retrieve-completed-processes.action';
import { useHistory, useLocation } from 'react-router-dom';
import authorisedRequest from '../utils/authorisedRequest';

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
    draggingListItem: {
      opacity: 0.6,
    },
    promptDraggableItem: {
      '&:hover': {
        backgroundColor: theme.palette.type === 'dark' ?  `${darken(theme.palette.background.default, 0.5)}` : `${theme.palette.action.selected}`,
        transition: '0.4s'
      },
      borderRadius: '10px',
      marginBottom: '5px',
      backgroundColor: theme.palette.type === 'dark'
      ? `${darken(theme.palette.background.default, 0.4)}`
      : lighten(theme.palette.action.selected, 0.5),
      height: '60px',
      width: '99%'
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
        backgroundColor: theme.palette.type === 'dark' ?  `${darken(theme.palette.background.default, 0.5)}` : `${theme.palette.action.selected}`,
        transition: '0.4s'
      },
      borderRadius: '10px',
      marginBottom: '5px',
      backgroundColor: theme.palette.type === 'dark'
      ? `${darken(theme.palette.background.default, 0.3)}`
      : lighten(theme.palette.action.selected, 0.5),
      height: '60px',
      width: '98%'
    },
    submitButton: {
      '&:hover': {
          transition: '0.2s',
          opacity: 0.8,
          scale: 1.1
      }
    },
    promptModalManagerPaper: {
      minWidth: '90vw'
    },
    stepButton: {
      '&:hover': {
        scale: 1.05,
        transition: '0.3s'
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

  const [managePromptsModalOpen, setManagePromptsModalOpen] = useState(false);
  const [newCustomPromptValue, setNewCustomPromptValue] = useState('');
  const [newCustomPromptHasError, setNewCustomPromptHasError] = useState(false);
  const [newCustomPromptHelperText, setNewCustomPromptHelperText] = useState('');;

  const [editCustomPromptModalOpen, setEditCustomPromptModalOpen] = useState(false);
  const [editCustomPromptModalhasError, setEditCustomPromptModalHasError] = useState(false);
  const [currentSelectedCustomPromptId, setCurrentSelectedCustomPromptId] = useState('');
  const [editCustomPromptModalHelperText, setEditCustomPromptModalHelperText] = useState('');
  
  const [prompts, setPrompts] = useState<IPrompt[]>([]);
  
  const history = useHistory();
  const location = useLocation();

  const { user } = useAuth();

  function getSteps() {
    return STEPS;
  }

  const onChangeNewCustomPrompt = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setNewCustomPromptHasError(false);
    setNewCustomPromptHelperText('');
    setNewCustomPromptValue(event.target.value);
  }

  const {
    caseStudyAnalysis: caseStudyAnalysisLeft,
    loading: completedProcessesLoading,
    plusExpiryDate
  } = useSelector((state: RootState) => state.completedProcesses)

  const { 
      loading, 
      pageToSelectionMap, 
      activeStep: currActiveStep,
      caseStudySubmissionInProgress,
      tokenInformationMap,
      currentSelectedIndex
  } = useSelector((state: RootState) => state.pdfViewer);

  const {
    loading: customPromptsLoading
  } = useSelector((state: RootState) => state.prompts)

  const {
    customUserPrompts
  } = useSelector((state: RootState) => state.prompts);

  useEffect(() => {
    setPrompts(customUserPrompts || []);
  }, [customUserPrompts])

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch({
      type: 'COMPLETE_REFRESH_PDF_VIEWER'
    } as Actions)
    setPrompts([]);
    return () => {
      dispatch({
        type: 'COMPLETE_REFRESH_PDF_VIEWER'
      } as Actions)
    }
  }, []);

  const anyPagesSelectedFunc = () => {
    let anyPagesSelected = !!pageToSelectionMap[0] && !!pageToSelectionMap[0].selectedPages && pageToSelectionMap[0].selectedPages.length !== 0
    if (anyPagesSelected)
      return true;
    if (!prompts)
      return false;
    for (let i = 1; i <= prompts.length; ++i) {
      if (pageToSelectionMap[i] && pageToSelectionMap[i].selectedPages && pageToSelectionMap[i].selectedPages.length !== 0) {
        return true;
      }
    }
    return false;
  }

  useEffect(() => {
    const unlisten = history.listen((locationParam, action) => {
      if (locationParam.pathname === location.pathname)
        return true;
      let anyPagesSelected = anyPagesSelectedFunc();
      if (anyPagesSelected) {
        if (action === 'PUSH')
          history.push('/app/upload');
        setModalContent("Are you sure you want to navigate away from this page. All of your selection progress will be lost");
        setModalTitle("Confirmation required");
        setModalProceedText("Proceed");
        setOnProceed(() => {
          return async () => {
              history.replace(locationParam.pathname);
              setModalOpen(false);
          }
        });
        setOnCancel(() => {
            return () => {
              setModalOpen(false);
            };
        });
        setModalOpen(true);
        return false;
      }
      return true;
    });
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      let anyPagesSelected = anyPagesSelectedFunc();
      if (anyPagesSelected) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      unlisten();
      window.removeEventListener("beforeunload", onBeforeUnload);
    }
  }, [pageToSelectionMap])

  useEffect(() => {
    if (!user)
      return;
    dispatch<any>(retrieveCustomPrompts(user));
  }, [user]) 

  const submitJobRequests = async () => {
    if (!user)
      return;
    dispatch({
      type: 'SUBMIT_CASE_STUDY_JOB_INITIATE'
    } as Actions)
    let jobRequests = [] as IJobRequest[];
    try {
      const appId = await getAppID(user);
      let content = "";
      for (const pageIdx of pageToSelectionMap[0].selectedPages.sort((a, b) => a - b)) {
        content += `<Page${pageIdx}>${tokenInformationMap.get(pageIdx)?.content || ""}</Page${pageIdx}>`
      }
      const newJobRequest = {
        content,
        defaultCaseSummary: true,
        prompts: []
      } as IJobRequest;

      newJobRequest.appId = appId;
      jobRequests.push(newJobRequest)
      if (prompts) {
        for (let i = 1; i <= prompts.length; ++i) {
          if (!pageToSelectionMap[i] || !pageToSelectionMap[i].selectedPages || pageToSelectionMap[i].selectedPages.length === 0)
            continue;
          let isolatedContent = "";
          for (const pageIdx of pageToSelectionMap[i].selectedPages.sort((a, b) => a - b)) {
            isolatedContent += `<Page${pageIdx}>${tokenInformationMap.get(pageIdx)?.content || ""}</Page${pageIdx}>`
          }
          const newCustomJobRequest = {
            content: isolatedContent,
            defaultCaseSummary: false,
            prompts: [{
              isolated: true,
              prompt: prompts[i - 1].prompt
            }]
          } as IJobRequest;
          newCustomJobRequest.appId = appId;
          jobRequests.push(newCustomJobRequest)
        }
      }
    } catch (error) {
      console.error(error);
      showSnackbar("An error occurred whilst submitting the case study for analysis. Please try again later", 'error', false, 5000);
      return;
    }

    try {
      await authorisedRequest({
        method: 'POST',
        url: 'https://case-study-app-7dbed.ts.r.appspot.com/startCaseStudyAnalysis',
        data: {
          jobRequests
        }
      });
      dispatch({
        type: 'SUBMIT_CASE_STUDY_JOB_SUCCESS'
      } as Actions)
      dispatch({
        type: 'START_CASE_STUDY_ANALYSIS',
        caseIdentifier: 'case'
      } as Actions)
      if (caseStudyAnalysisLeft !== null && caseStudyAnalysisLeft > 0) {
        dispatch({
          type: 'SET_COMPLETED_PROCESSES',
          caseStudyAnalysis: caseStudyAnalysisLeft - 1
        } as Actions)
      }
    } catch (error) {
      console.error(error);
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
        submitJobRequests()
          .then(() => {
            console.log("Jobs submitted")
          })
          .catch(err => console.error(err));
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
      let anyPagesSelected = anyPagesSelectedFunc();
      if (!anyPagesSelected) {
        dispatch({
          type: 'COMPLETE_REFRESH_PDF_VIEWER'
        } as Actions)
        setPrompts([]);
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
            setPrompts([])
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

  if (caseStudySubmissionInProgress || !customUserPrompts) {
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

  if (customPromptsLoading || completedProcessesLoading || caseStudyAnalysisLeft === null) {
    return (
      <Box display='flex' width='100%' height='calc(100vh - 64px)' alignItems='center' justifyContent='center' flexDirection='column'>
        <Box display='flex' flexDirection='column' alignItems='center'>
            <div style={{ display: 'inline-block', textAlign: 'center' }}>
                <Typography variant="h4">
                    Loading...
                </Typography>
                <LinearProgress style={{ width: '100%' }} />
            </div>
        </Box>
      </Box>
    )
  }

  const applyPageSelectionToAll = () => {
    dispatch({
      type: 'APPLY_PAGE_SELECTION_TO_ALL',
      customPromptIndex: currentSelectedPrompt,
      numCustomPrompts: prompts?.length || 0
    } as Actions)
  };

  const initiateManagePrompts = () => {
    setManagePromptsModalOpen(true);
    setNewCustomPromptHasError(false);
    setNewCustomPromptHelperText('');
    setNewCustomPromptValue('');
  }

  const handleDragEnd = (result: DropResult) => {
    if (!prompts)
        return;
    if (!result.destination) 
      return; // Not dropped in a valid location

    const reorderedPrompts = Array.from(prompts);
    const [reorderedPrompt] = reorderedPrompts.splice(result.source.index, 1);
    reorderedPrompts.splice(result.destination.index, 0, reorderedPrompt);

    setPrompts(reorderedPrompts);
  };

  const addNewCustomPrompt = (validate: boolean) => {
    if (!newCustomPromptValue || newCustomPromptValue.trim() === "") {
      if (!validate)
        return;
      setNewCustomPromptHasError(true);
      setNewCustomPromptHelperText('Prompt cannot be empty');
      return;
    }
    setNewCustomPromptHasError(false);
    setNewCustomPromptHelperText('');
    setPrompts(prev => [...prev, {
      id: generateRandomKey(),
      prompt: newCustomPromptValue,
      timeAddedStr: formatDate(new Date()),
      order: prev.length
    }])
    setNewCustomPromptValue('');
  }

  const deleteCustomPrompt = (promptId: string) => {
    const numPrompts = prompts.length
    const promptIdx = prompts.findIndex(p => p.id === promptId);
    if (promptIdx === -1)
      return;
    setPrompts(prompts.filter((_, i) => i !== promptIdx));
    dispatch({
      type: 'DELETE_CUSTOM_PROMPT',
      numPrompts,
      promptIdx
    } as Actions)
  }

  const initiateEditCustomPrompt = (promptId: string) => {
    setCurrentSelectedCustomPromptId(promptId)
    setEditCustomPromptModalHasError(false);
    setEditCustomPromptModalHelperText('');
    setEditCustomPromptModalOpen(true);
  }

  const finishEditCustomPrompt = async (promptStr: string) => {
    if (!promptStr || promptStr.trim() === "") {
      setEditCustomPromptModalHasError(true);
      setEditCustomPromptModalHelperText('Prompt cannot be empty');
      return;
    }
    setPrompts(prev => {
      const matchingPrompt = prev.find(p => p.id === currentSelectedCustomPromptId);
      if (!matchingPrompt)
        return prev;
      matchingPrompt.prompt = promptStr;
      return prev;
    })
    setCurrentSelectedCustomPromptId('')
    setEditCustomPromptModalHasError(false);
    setEditCustomPromptModalHelperText('');
    setEditCustomPromptModalOpen(false);
  }

  return (
    <div className={classes.root}>
      {
        activeStep === 0 &&
        <Upload 
          scale={false} 
          disabled={caseStudyAnalysisLeft === 0} 
          infoNode={
            <InfoText 
              isError={caseStudyAnalysisLeft === 0} 
              message={caseStudyAnalysisLeft > 0 ? `${caseStudyAnalysisLeft} ${caseStudyAnalysisLeft > 1 ? 'Case study analyses' : ''} remaining ${!!plusExpiryDate ? `until ${plusExpiryDate}` : 'this month'}` : (caseStudyAnalysisLeft === 0 ? "You've reached your PDF Chat limit for the month" : `Unlimited Case Study Analyses remaining ${!!plusExpiryDate ? `until ${plusExpiryDate}` : 'this month'}`)} 
            />
          } 
          setFile={setFile} dropFileText='Drag and drop case to start process' 
          paddingHorizontal='20vw' 
          onDropRejected={rejectedFiles => {
              if (rejectedFiles.length === 0)
                  return;
              if (rejectedFiles.length === 1) {
                  showSnackbar(`Case study analysis currently only supports PDF Files. The following file was rejected: ${rejectedFiles[0].name}`, 'error', false, 3000);
              } else {
                  let nonAccepetedDroppedFilesStr = rejectedFiles.map((f, i) => i === rejectedFiles.length - 1 ? '' : f.name).join(", ");
                  nonAccepetedDroppedFilesStr = nonAccepetedDroppedFilesStr.substring(0, nonAccepetedDroppedFilesStr.length - 1);
                  nonAccepetedDroppedFilesStr += ` and ${rejectedFiles[rejectedFiles.length - 1].name}`;
                  showSnackbar(`Case study analysis currently only supports PDF Files. The following file was rejected: ${nonAccepetedDroppedFilesStr}`, 'error', false, 3000);
              }
          }}
          acceptedFiles={['.pdf']}
        />
      }
      {
        (activeStep === 1 || activeStep === 2) && droppedFile &&
        <Grid container>
          {
            activeStep === 2 &&
            <Grid item xs={3}>
              <List style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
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
                        selected={index === currentSelectedIndex - 1}
                        className={classes.listItemHover}
                        key={prompt.id}
                      >
                          <ListItemText 
                            primary={prompt.prompt} 
                            secondary={pageToSelectionMap[index + 1]?.selectedPages?.length > 0 ? `Pages ${pageToSelectionMap[index + 1]!.selectedPages.sort((a, b) => a - b)!.join(', ')}` : 'No pages selected'} 
                          />
                          {
                            prompts.length > 1 && index === currentSelectedPrompt && pageToSelectionMap[index + 1]?.selectedPages?.length > 0 &&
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
                  <Box width="100%" display="flex" flexDirection="column" justifyContent="center" alignItems="center" marginTop="10px">
                    {
                      (!prompts || prompts.length === 0) &&
                      <Typography variant='h6' style={{ textAlign: 'center', marginBottom: '10px' }}>
                        No custom prompts added
                      </Typography>
                    }
                    <Button 
                        onClick={initiateManagePrompts}
                        startIcon={<SettingsOutlinedIcon />}
                        variant="outlined"
                    >
                        Add/Remove/Edit prompts
                    </Button>
                  </Box>
                  {
                      prompts?.length > 0 &&
                      <Box marginTop='10px'>
                        <InfoText 
                            isError={prompts.length >= 5} 
                            message={prompts.length < 5 ? `${5 - prompts.length} custom prompts remaining` : `No custom prompts remaining`} 
                        />
                      </Box>
                  }
              </List>
            </Grid>
          }

          <Grid item xs={activeStep === 1 ? 12 : 9}>
              <PdfViewer 
                file={droppedFile!} 
                prefixWord={activeStep === 1 ? 'Analyse' : 'Use'}
                prompts={prompts}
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
        <Stepper nonLinear activeStep={activeStep}>
          {getSteps().map((label, index) => {
            const stepProps: { completed?: boolean } = {};
            const labelProps: { optional?: React.ReactNode, error?: boolean } = {};
            if (index === 2 && (!prompts || prompts.length === 0)) {
              labelProps.optional = (
                <Typography variant="caption" color="error">
                  No custom prompts added
                </Typography>
              )
              labelProps.error = true;
            }
            return (
              <Step key={label} {...stepProps} style={{ display: 'flex' }} className={activeStep === index || activeStep === 0 || activeStep === 3 || ((activeStep !== index - 1) && (activeStep !== index + 1)) ? '' : classes.stepButton}>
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
                {
                    activeStep === index || activeStep === 0 || activeStep === 3 || ((activeStep !== index - 1) && (activeStep !== index + 1)) ?
                     <StepLabel {...labelProps}>{label}</StepLabel>
                    :
                    <StepButton onClick={() => {
                      if (index < activeStep) {
                        handleBack();
                      } else {
                        handleForward();
                      }
                    }}>
                      <StepLabel {...labelProps}>{label}</StepLabel>
                    </StepButton>
                }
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
      {
        modalOpen &&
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
      }
      {
        editCustomPromptModalOpen &&
        <FormDialog
            open={editCustomPromptModalOpen}
            setOpen={setEditCustomPromptModalOpen}
            title={'Edit'}
            content={'Edit your custom prompt below'}
            handleProceed={finishEditCustomPrompt}
            handleCancel={() => setEditCustomPromptModalOpen(false)}
            hasError={editCustomPromptModalhasError}
            setHasError={setEditCustomPromptModalHasError}
            helperText={editCustomPromptModalHelperText}
            setHelperText={setEditCustomPromptModalHelperText}
            proceedText={'Proceed'}
            cancelText='Cancel'
            contentPlaceholder='prompt'
            initialValue={prompts.find(p => p.id === currentSelectedCustomPromptId)?.prompt || ''}
        />
      }
      <Dialog onKeyUp={e => {
        if (e.keyCode === 13) {
          e.preventDefault();
          addNewCustomPrompt(false);
        }
      }} open={managePromptsModalOpen && activeStep === 2} onClose={() => setManagePromptsModalOpen(false)} classes={{paper: classes.promptModalManagerPaper }} aria-labelledby="form-dialog-title">
        <DialogTitle id="form-dialog-title">Custom Prompt Manager</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Input a new custom prompt below
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="name"
            label="prompt"
            type="text"
            fullWidth
            value={newCustomPromptValue}
            onChange={onChangeNewCustomPrompt}
            error={newCustomPromptHasError}
            helperText={newCustomPromptHelperText}
            disabled={prompts.length >= 5}
            InputProps={{
              endAdornment: (
                prompts.length < 5 &&
                <InputAdornment position="end">
                  <Tooltip title="Add">
                    <IconButton onClick={() => addNewCustomPrompt(true)}>
                      <AddOutlined />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              )
            }}
          />
          <Box overflow="auto" height="40vh">
            {
              prompts?.length > 0 ?
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="draggable-list">
                  {
                    provided => (
                      <div ref={provided.innerRef} {...provided.droppableProps}>
                        <List style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                          {
                            (prompts || ([] as IPrompt[])).map((prompt, index) => {
                              return (
                                <Draggable key={prompt.id} draggableId={prompt.id} index={index}>
                                  {
                                    (provided, snapshot) => (
                                      <ListItem
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        className={snapshot.isDragging ? classes.draggingListItem : classes.promptDraggableItem}
                                        key={prompt.id}
                                        ref={provided.innerRef}
                                        onDoubleClick={() => initiateEditCustomPrompt(prompt.id)}
                                      >
                                        <ListItemText 
                                          primary={prompt.prompt} 
                                        />
                                        <IconButton edge="end" aria-label="delete" onClick={() => initiateEditCustomPrompt(prompt.id)}>
                                            <Tooltip title="Edit">
                                                <EditOutlined />
                                            </Tooltip>
                                        </IconButton>
                                        <IconButton edge="end" aria-label="delete" onClick={() => deleteCustomPrompt(prompt.id)}>
                                            <Tooltip title="Remove">
                                                <DeleteOutlineOutlined />
                                            </Tooltip>
                                        </IconButton>
                                      </ListItem>
                                    )
                                  }
                                </Draggable>
                              )
                            })
                          }
                        </List>
                      </div>
                    )
                  }
                </Droppable>
              </DragDropContext> :
              <Box height="100%" width="100%" display="flex" justifyContent="center" alignItems="center">
                <Typography variant='h6' style={{ textAlign: 'center' }}>No custom prompts added yet</Typography>
              </Box>
            }
          </Box>
        </DialogContent>
        <DialogActions>
        <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
          <Box flex={1}>
            <InfoText isError={prompts.length >= 5} message={prompts.length < 5 ? `${5 - prompts.length} custom prompts remaining` : `No custom prompts remaining`} />
          </Box>
          <Button onClick={() => setManagePromptsModalOpen(false)}>
            Close
          </Button>
        </Box>
        </DialogActions>
      </Dialog>
      {
        (loading) &&
        <Backdrop className={classes.backdrop} open={loading}>
            <CircularProgress color="inherit" />
        </Backdrop>
      }
    </div>
  );
}

export default InitialStepper;