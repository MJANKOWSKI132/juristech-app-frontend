import React, { FC, useState, useEffect } from 'react';
import { DragDropContext, Draggable, Droppable, DropResult } from 'react-beautiful-dnd';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemText from '@material-ui/core/ListItemText';
import { Avatar, Backdrop, Box, Button, CircularProgress, IconButton, LinearProgress, ListItemAvatar, Theme, Tooltip, Typography, createStyles, darken, lighten, makeStyles } from '@material-ui/core';
import HelpOutlineOutlinedIcon from '@material-ui/icons/HelpOutlineOutlined';
import '../index.css';
import FormDialog from './FormDialog';
import Lottie from 'react-lottie';
import lawScalesAnimationData from '../lottie/law-scales.json';
import { defaultOptions } from '../utils/default-lottie-options';
import { User } from 'firebase/auth';
import { Timestamp, addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, updateDoc, where, writeBatch } from 'firebase/firestore';
import { auth, firestore, functions } from '../firebase';
import { IPrompt } from '../models/prompt';
import CustomDialog from './CustomDialog';
import formatDate from '../utils/format-date';
import showSnackbar from '../utils/show-snackbar';
import EditOutlinedIcon from '@material-ui/icons/EditOutlined';
import DeleteOutlineOutlinedIcon from '@material-ui/icons/DeleteOutlineOutlined';
import AddOutlinedIcon from '@material-ui/icons/AddOutlined';
import { RotateLeftOutlined, SaveOutlined } from '@material-ui/icons';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { useDispatch } from 'react-redux';
import { Actions } from '../types';
import { retrieveCustomPrompts } from '../actions/retrieve-custom-prompts.action';
import * as FingerprintJS from '@fingerprintjs/fingerprintjs';     
import { useAuth } from '../AuthProvider';
import getAppID from '../utils/get-app-id';
import InfoText from './InfoText';
import { httpsCallable } from 'firebase/functions';
interface CustomPromptsViewProps {
  onReorder: (prompts: IPrompt[]) => void;
}

const useStyles = makeStyles((theme: Theme) => createStyles({
    draggingListItem: {
        opacity: 0.6,
        borderBottom: `1px solid ${theme.palette.grey[500]}`
    },
    promptDraggableItem: {
        '&:hover': {
            backgroundColor: theme.palette.type === 'dark' ?  `${darken(theme.palette.background.default, 0.5)}` : `${theme.palette.action.selected}`,
            transition: '0.4s'
        },
        borderRadius: '10px',
        marginBottom: '5px',
        backgroundColor: theme.palette.type === 'dark'
        ? `${darken(theme.palette.background.default, 0.2)}`
        : lighten(theme.palette.action.selected, 0.5),
        height: '60px',
        width: '95%'
    },
    container: {
        // Set a fixed height for the parent container to prevent buttons from moving
        height: 'calc(100vh - 64px)', // Adjust the height as needed, 60px is the height of the header (if you have one)
        display: 'flex',
        width: '100%',
        flexDirection: 'column',
        justifyContent: 'space-between'
    },
    listContainer: {
        flex: 1, // Make the list container take the remaining height
        overflowY: 'auto', // Add vertical scroll if the list overflows,
        marginLeft: '10px',
        marginRight: '10px'
    },
    buttonsContainer: {
        display: 'flex',
        height: '40px',
        justifyContent: 'center',
        marginTop: '10px',
        marginBottom: '10px',
        width: '100%'
    },
    backdrop: {
        zIndex: theme.zIndex.drawer + 1,
        color: '#fff',
    },
}))

const CustomPromptsView: FC<CustomPromptsViewProps> = ({ onReorder }) => {
    const [originalLoaded, setOriginalLoaded] = useState(false);
    const [originalLoadedPrompts, setOriginalLoadedPrompts] = useState<IPrompt[]>([]);
    const [promptsModified, setPromptsModified] = useState(false);

    const [promptModalOpen, setPromptModalOpen] = useState(false);
    const [addMode, setAddMode] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [promptModalTitle, setPromptModalTitle] = useState('');
    const [promptModalContent, setPromptModalContent] = useState('');
    const [promptModalProceedText, setPromptModalProceedText] = useState('');
    const [promptModalInitialValue, setPromptModalInitialValue] = useState('');
    const [currentSelectedPromptId, setCurrentSelectedPromptId] = useState<string | null>('');
    
    const [loading, setLoading] = useState(true);
    const [mostRecentDocRefAddedId, setMostRecentDocRefAddedId] = useState<string | null>(null);
    const [inputtedPromptHasError, setInputtedPromptHasError] = useState(false);
    const [inputtedPromptHelperText, setInputtedPromptHelperText] = useState('');
    const [initialLoading, setInitialLoading] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState('');
    const [modalTitle, setModalTitle] = useState('');
    const [proceedText, setProceedText] = useState('');
    const [onProceed, setOnProceed] = useState<(() => Promise<void>) | null>(null);
    const [initPromptsLoaded, setInitLoadedPromptsLoaded] = useState(false);

    const { customUserPrompts: prompts } = useSelector((state: RootState) => state.prompts);

    const { user } = useAuth();

    const dispatch = useDispatch();

    const handleDragEnd = (result: DropResult) => {
        if (!prompts)
            return;
        if (!result.destination) return; // Not dropped in a valid location

        const reorderedPrompts = Array.from(prompts);
        const [reorderedPrompt] = reorderedPrompts.splice(result.source.index, 1);
        reorderedPrompts.splice(result.destination.index, 0, reorderedPrompt);

        dispatch({
            type: 'CHANGE_CUSTOM_PROMPTS',
            newCustomPrompts: reorderedPrompts
        } as Actions)

        setPromptsModified(true);
        // onReorder(reorderedItems);
    };

    const proceedWithPrompt = async (prompt: string) => {
        if (!prompt || prompt.trim() === "") {
            setInputtedPromptHasError(true);
            setInputtedPromptHelperText("Prompt cannot be empty")
            return;
        }
        if (addMode) {
            setPromptModalOpen(false);
            await addPrompt(prompt);
            setPromptModalOpen(false);
            setAddMode(false);
            return;
        } 
        if (editMode) {
            setPromptModalOpen(false);
            await editPrompt(prompt);
            setPromptModalOpen(false);
            setEditMode(false);
            setCurrentSelectedPromptId(null)
            return;
        }
    }

    useEffect(() => {
        if (!mostRecentDocRefAddedId)
            return;
        showSnackbar("Successfully added new prompt", 'success', true, 4000, () => {
            return async () => {
                if (!mostRecentDocRefAddedId)
                    return;
                setLoading(false);
                await deletePrompt(mostRecentDocRefAddedId);
                setMostRecentDocRefAddedId(null);
            };
        })
    }, [mostRecentDocRefAddedId])

    const addPrompt = async (prompt: string) => {
        if (!user)
            return;
        if (prompts && prompts.length >= 5) {
            showSnackbar('You have reached your custom prompt limit', 'error', false, 3000);
            return;
        }
        setLoading(true);
        try {
            const appId = await getAppID(user);
            const newPrompt = {
                prompt,
                default: false,
                isolated: false,
                timeAdded: new Date(),
                order: prompts?.length || 0
            } as any;

            const { data } = await httpsCallable(functions, 'addCustomPrompt')({
                appId,
                prompt,
                isolated: false,
                timeAdded: new Date(),
                order: prompts?.length || 0,
                isDefault: false
            });
            const newData = data as any;

            const newPrompts = [...originalLoadedPrompts, {
                id: newData.id,
                prompt: newPrompt.prompt,
                order: prompts?.length || 0
            } as IPrompt]
            dispatch({
                type: 'CHANGE_CUSTOM_PROMPTS',
                newCustomPrompts: newPrompts
            } as Actions)
            setOriginalLoadedPrompts(newPrompts);
            setOriginalLoaded(true);
            setPromptsModified(false)

            setMostRecentDocRefAddedId(newData.id)
        } catch (error) {
            showSnackbar('An error ocurred whilst adding your custom prompt. Please try again later', 'error', false, 3000);
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    const editPrompt = async (newPromptStr: string) => {
        if (!user)
            return;
        setLoading(true);
        try {
            const appId = await getAppID(user);
            const promptDocRef = doc(firestore, 'USERS', appId, 'PROMPTS', currentSelectedPromptId!);
            await updateDoc(promptDocRef, {
                prompt: newPromptStr
            })

            const newPrompts = [...originalLoadedPrompts];
            const matching = newPrompts.find(p => p.id === currentSelectedPromptId);
            if (!matching)
                throw new Error(`Could not find prompt with ID: ${currentSelectedPromptId}`);
            matching.prompt = newPromptStr;
            dispatch({
                type: 'CHANGE_CUSTOM_PROMPTS',
                newCustomPrompts: newPrompts
            } as Actions)
            setOriginalLoadedPrompts(newPrompts);
            setOriginalLoaded(true);
            setPromptsModified(false)

            showSnackbar("Successfully edited custom prompt", 'success', false);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    const deletePrompt = async (promptId: string, showConfirmationModal = false) => {
        if (!user)
            return;
        setLoading(false);
        try {
            const appId = await getAppID(user);
            const promptRef = doc(firestore, 'USERS', appId, 'PROMPTS', promptId);
            await deleteDoc(promptRef);

            const newPrompts = [...originalLoadedPrompts.filter(p => p.id !== promptId)];
            dispatch({
                type: 'CHANGE_CUSTOM_PROMPTS',
                newCustomPrompts: newPrompts
            } as Actions)
            setOriginalLoadedPrompts(newPrompts)
            setOriginalLoaded(true);
            setPromptsModified(false)

            showSnackbar("Successfully deleted prompt!", 'success', false);
        } catch (error) {
            console.error(error);
            showSnackbar("An error occurred whilst deleting the prompt. Please try again later", 'error', false);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!user)
            return;
        if (!!prompts) {
            setInitialLoading(false);
            setLoading(false);
            setOriginalLoaded(true);
            setPromptsModified(false);
            setOriginalLoadedPrompts(prompts);
            setInitLoadedPromptsLoaded(true);
        } else {
            dispatch<any>(retrieveCustomPrompts(user)); // TODO: redo
        }
    }, [user]);

    useEffect(() => {
        if (!initPromptsLoaded && prompts) {
            setInitialLoading(false);
            setLoading(false);
            setOriginalLoaded(true);
            setPromptsModified(false);
            setOriginalLoadedPrompts(prompts);
            setInitLoadedPromptsLoaded(true);
        }
    }, [prompts])

    const resetPrompts = () => {
        if (!promptsModified)
            return;
        dispatch({
            type: 'CHANGE_CUSTOM_PROMPTS',
            newCustomPrompts: originalLoadedPrompts
        } as Actions)
        setPromptsModified(false);

        showSnackbar("Prompts reset!", 'success', false);
    }

    const saveModifiedPrompts = async () => {
        if (!user || !promptsModified || !prompts)
            return;
        setLoading(true);
        const batch = writeBatch(firestore);
        try {
            const appId = await getAppID(user);
            prompts.forEach((prompt, index) => {
                const promptRef = doc(firestore, 'USERS', appId, 'PROMPTS', prompt.id);
                batch.update(promptRef, {
                    order: index
                })
            })
            await batch.commit();

            setOriginalLoadedPrompts([...prompts]);
            setOriginalLoaded(true);
            setPromptsModified(false);

            showSnackbar("Order of prompts updated!", 'success', false);
        } catch (error) {
            console.error(error);
            showSnackbar("An error occurred whilst re-ordering the prompts. Please try again later", 'error', false);
        } finally {
            setLoading(false);
        }
    };

    const attemptDelete = (promptId: string) => {
        setModalContent("Are you sure you wish to delete this prompt? This operation cannot be reversed");
        setModalTitle("Confirmation required");
        setOnProceed(() => {
            return async () => {
                await deletePrompt(promptId);
                setModalOpen(false);
            }
        });
        setProceedText("Proceed");
        setModalOpen(true);
    }

    const classes = useStyles();

    if (initialLoading) {
        return (
          <div style={{ width: '100%', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography variant="h4" style={{ textAlign: 'center' }}>
                Loading custom prompts...
              </Typography>
              <LinearProgress style={{ width: '100%', minWidth: '200px' }} />
            </div>
          </div>
        );
    }

    const initiateEdit = (prompt: IPrompt) => {
        setAddMode(false);
        setEditMode(true);
        setPromptModalTitle('Modify custom prompt');
        setPromptModalContent('Modify your existing prompt')
        setPromptModalProceedText('Submit');
        setPromptModalInitialValue(prompt.prompt);
        setInputtedPromptHasError(false);
        setInputtedPromptHelperText('');
        setCurrentSelectedPromptId(prompt.id)
        setPromptModalOpen(true);
    };

    return (
        <>
            <div className={classes.container}>
                <div style={{width: '100%', display: 'flex', justifyContent: 'center', marginTop: '5px', flexDirection: 'column'}}>
                    <Typography style={{ textAlign: 'center' }} variant="h6" gutterBottom>
                        Add custom prompts
                    </Typography>
                    <Typography style={{ textAlign: 'center' }} variant="body2" component="p" gutterBottom>
                        These prompts will be used by default when performing a Case Study Analysis (You can also edit them later on)
                    </Typography>
                </div>
                {
                    !prompts || prompts.length === 0 ?
                    <Box>
                        <Lottie isClickToPauseDisabled={true} options={{...defaultOptions, animationData: lawScalesAnimationData}} width={400} height={400} />
                        <div style={{width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '20px'}}>
                            <Typography variant="h6">
                                No custom prompts added yet
                            </Typography>
                        </div>
                    </Box> 
                    :
                    <div className={classes.listContainer}>
                        <DragDropContext onDragEnd={handleDragEnd}>
                            <Droppable droppableId="draggable-list">
                                {(provided) => (
                                    <div ref={provided.innerRef} {...provided.droppableProps}>
                                        <List style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                            {prompts.map((prompt, index) => (
                                                <Draggable key={prompt.id} draggableId={prompt.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <ListItem
                                                            onDoubleClick={() => initiateEdit(prompt)}
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            className={snapshot.isDragging ? classes.draggingListItem : classes.promptDraggableItem} 
                                                        >
                                                            <ListItemAvatar>
                                                                <HelpOutlineOutlinedIcon />
                                                            </ListItemAvatar>
                                                            <ListItemText primary={prompt.prompt} />
                                                            <IconButton edge="end" aria-label="delete" onClick={() => {
                                                                throw new Error('Error thrown!');
                                                                initiateEdit(prompt);
                                                            }}>
                                                                <Tooltip title="Edit">
                                                                    <EditOutlinedIcon />
                                                                </Tooltip>
                                                            </IconButton>
                                                            <IconButton edge="end" aria-label="delete" onClick={() => attemptDelete(prompt.id)}>
                                                                <Tooltip title="Remove">
                                                                    <DeleteOutlineOutlinedIcon />
                                                                </Tooltip>
                                                            </IconButton>
                                                        </ListItem>
                                                    )}
                                                </Draggable>
                                            ))}
                                        </List>
                                    </div>
                                )}
                            </Droppable>
                        </DragDropContext>
                        {
                            prompts?.length > 0 &&
                            <InfoText 
                                isError={prompts.length === 5} 
                                message={prompts.length < 5 ? `${5 - prompts.length} custom prompts remaining` : `No custom prompts remaining`} 
                            />
                        }
                    </div>
                }
                <div className={classes.buttonsContainer}>
                    <Button 
                        variant="contained" 
                        style={{marginRight: '5px' }} 
                        onClick={() => {
                            setEditMode(false);
                            setAddMode(true);
                            setPromptModalTitle('Add custom prompt');
                            setPromptModalContent('Enter your custom prompt below')
                            setPromptModalProceedText('Add');
                            setPromptModalInitialValue('');
                            setInputtedPromptHasError(false);
                            setInputtedPromptHelperText('');
                            setPromptModalOpen(true);
                            setCurrentSelectedPromptId(null)
                        }}
                        startIcon={<AddOutlinedIcon />}
                        color="primary"
                        disabled={!prompts || prompts.length >= 5}
                    >
                        Add
                    </Button>
                    <Button 
                        disabled={!promptsModified} 
                        variant="contained" 
                        style={{marginLeft: '5px', marginRight: '5px' }}
                        onClick={saveModifiedPrompts}
                        startIcon={<SaveOutlined />}
                    >
                        Save
                    </Button>
                    <Button 
                        disabled={!promptsModified} 
                        variant="contained" 
                        color="secondary" 
                        style={{marginLeft: '5px' }}
                        onClick={resetPrompts}
                        startIcon={<RotateLeftOutlined />}
                    >
                        Reset
                    </Button>
                </div>
            </div>
            {
                promptModalOpen &&
                <FormDialog
                    open={promptModalOpen}
                    setOpen={setPromptModalOpen}
                    title={promptModalTitle}
                    content={promptModalContent}
                    handleProceed={proceedWithPrompt}
                    handleCancel={() => setPromptModalOpen(false)}
                    hasError={inputtedPromptHasError}
                    setHasError={setInputtedPromptHasError}
                    helperText={inputtedPromptHelperText}
                    setHelperText={setInputtedPromptHelperText}
                    proceedText={promptModalProceedText}
                    cancelText='Cancel'
                    contentPlaceholder='prompt'
                    initialValue={promptModalInitialValue}
                />
            }
            {
                modalOpen &&
                <CustomDialog 
                    open={modalOpen} 
                    content={modalContent} 
                    title={modalTitle} 
                    setOpen={setModalOpen}
                    onCancel={() => setModalOpen(false)}
                    proceedText={proceedText}
                    onProceed={async () => {
                        if (onProceed)
                            await onProceed();
                    }}
                    cancelText='Cancel'
                />
            }
            <Backdrop className={classes.backdrop} open={loading}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </>
    );
};

export default CustomPromptsView;