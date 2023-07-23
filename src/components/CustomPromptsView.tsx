import React, { FC, useState, useEffect } from 'react';
import { DragDropContext, Draggable, Droppable, DropResult } from 'react-beautiful-dnd';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemText from '@material-ui/core/ListItemText';
import { Avatar, Backdrop, Button, CircularProgress, IconButton, LinearProgress, ListItemAvatar, Theme, Typography, createStyles, makeStyles } from '@material-ui/core';
import { Clear, Help } from '@material-ui/icons';
import '../index.css';
import FormDialog from './FormDialog';
import { Color } from '@material-ui/lab';
import GenericSnackbar from './GenericSnackbar';
import Lottie from 'react-lottie';
import lawScalesAnimationData from '../lottie/law-scales.json';
import { defaultOptions } from '../utils/default-lottie-options';
import { User } from 'firebase/auth';
import { Timestamp, addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, where, writeBatch } from 'firebase/firestore';
import { auth, firestore } from '../firebase';
import { IPrompt } from '../models/prompt';
import CustomDialog from './CustomDialog';

interface CustomPromptsViewProps {
  onReorder: (prompts: IPrompt[]) => void;
}

const useStyles = makeStyles((theme: Theme) => createStyles({
    draggingListItem: {
        opacity: 0.6
    },
    container: {
        // Set a fixed height for the parent container to prevent buttons from moving
        height: 'calc(100vh - 60px)', // Adjust the height as needed, 60px is the height of the header (if you have one)
        display: 'flex',
        width: '100%',
        flexDirection: 'column',
    },
    listContainer: {
        flex: 1, // Make the list container take the remaining height
        overflowY: 'auto', // Add vertical scroll if the list overflows
    },
    buttonsContainer: {
        display: 'flex',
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
    const [prompts, setPrompts] = useState<IPrompt[]>([]);
    const [originalLoaded, setOriginalLoaded] = useState(false);
    const [originalLoadedPrompts, setOriginalLoadedPrompts] = useState<IPrompt[]>([]);
    const [promptsModified, setPromptsModified] = useState(false);

    const [addPromptModalOpen, setAddPromptModalOpen] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState<Color>('success');
    const [showSnackbarUndo, setShowSnackbarUndo] = useState(false);
    const [snackbarUndo, setSnackbarUndo] = useState<(() => Promise<any>) | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [mostRecentDocRefAddedId, setMostRecentDocRefAddedId] = useState<string | null>(null);
    const [inputtedPromptHasError, setInputtedPromptHasError] = useState(false);
    const [inputtedPromptHelperText, setInputtedPromptHelperText] = useState('');
    const [initialLoading, setInitialLoading] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState('');
    const [modalTitle, setModalTitle] = useState('');
    const [proceedText, setProceedText] = useState('');
    const [onProceed, setOnProceed] = useState<(() => Promise<void>) | null>(null);

    const handleDragEnd = (result: DropResult) => {
        if (!result.destination) return; // Not dropped in a valid location

        const reorderedPrompts = Array.from(prompts);
        const [reorderedPrompt] = reorderedPrompts.splice(result.source.index, 1);
        reorderedPrompts.splice(result.destination.index, 0, reorderedPrompt);

        setPrompts(reorderedPrompts);
        setPromptsModified(true);
        // onReorder(reorderedItems);
    };

    const addInputtedPrompt = async (prompt: string) => {
        if (!prompt || prompt.trim() === "") {
            setInputtedPromptHasError(true);
            setInputtedPromptHelperText("Prompt cannot be empty")
            return;
        }
        await addPrompt(prompt);
        setAddPromptModalOpen(false);
        await retrieveCustomPrompts(currentUser, true);
    }

    useEffect(() => {
        if (!mostRecentDocRefAddedId)
            return;
        setSnackbarOpen(true);
        setShowSnackbarUndo(true);
        setSnackbarUndo(() => {
            return async () => {
                if (!mostRecentDocRefAddedId)
                    return;
                setLoading(false);
                await deletePrompt(mostRecentDocRefAddedId);
                await retrieveCustomPrompts(currentUser, true);
                setMostRecentDocRefAddedId(null);
            };
        })
        setSnackbarMessage("Successfully added new prompt");
        setSnackbarSeverity('success');
    }, [mostRecentDocRefAddedId])

    const retrieveCustomPrompts = async (user: User | null, setOriginal: boolean) => {
        if (!user)
            return;
        setLoading(true);
        try {
            const q = query(
                collection(firestore, 'PROMPTS'),
                where('userId', '==', user.uid),
                orderBy('order', 'asc')
            )
            const querySnapshot = await getDocs(q);
            const parsedLoadedPrompts = querySnapshot.docs.map(doc => {
                const data = doc.data();

                const date = (data.timeAdded as Timestamp).toDate();
                const timeString = date.toLocaleString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                });

                const dateString: string = date.toLocaleString('en-US', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                });

                const niceLookingDate: string = `${timeString} ${dateString}`;

                return {
                    id: doc.id,
                    timeAddedStr: niceLookingDate,
                    prompt: data.prompt,
                    order: data.order,
                }
            });
            setPrompts(parsedLoadedPrompts);
            if (setOriginal) {
                setOriginalLoadedPrompts(parsedLoadedPrompts);
                setOriginalLoaded(true);
                setPromptsModified(false)
            }
        } catch (error) {
            console.error(error);
        } finally {
            setInitialLoading(false);
            setLoading(false);
        }
    }

    const addPrompt = async (prompt: string) => {
        if (!currentUser)
            return;
        setLoading(true);
        try {
            const newPrompt = {
                prompt,
                default: false,
                isolated: false,
                timeAdded: new Date(),
                userId: currentUser.uid,
                order: prompts.length
            } as Partial<IPrompt>;
            const docRef = await addDoc(collection(firestore, 'PROMPTS'), newPrompt);
            setMostRecentDocRefAddedId(docRef.id)
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    const deletePrompt = async (promptId: string, showConfirmationModal = false) => {
        if (!currentUser)
            return;
        setLoading(false);
        try {
            const promptRef = doc(firestore, 'PROMPTS', promptId);
            await deleteDoc(promptRef);

            setSnackbarOpen(true);
            setShowSnackbarUndo(false);
            setSnackbarMessage("Successfully deleted prompt!");
            setSnackbarSeverity('success');
        } catch (error) {
            console.error(error);
            setSnackbarOpen(true);
            setShowSnackbarUndo(false);
            setSnackbarMessage("An error occurred whilst deleting the prompt. Please try again later");
            setSnackbarSeverity('error');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!auth.currentUser?.uid)
            return;
        retrieveCustomPrompts(currentUser, !originalLoaded);
    }, [currentUser]);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async user => {
            if (!user)
                return;
            setCurrentUser(user);
        })
        return unsubscribe;
    })

    const resetPrompts = () => {
        if (!promptsModified)
            return;
        setPrompts(originalLoadedPrompts);
        setPromptsModified(false);

        setSnackbarOpen(true);
        setShowSnackbarUndo(false);
        setSnackbarMessage("Prompts reset!");
        setSnackbarSeverity('success');
    }

    const saveModifiedPrompts = async () => {
        if (!currentUser || !promptsModified)
            return;
        setLoading(true);
        const batch = writeBatch(firestore);
        try {
            prompts.forEach((prompt, index) => {
                const promptRef = doc(firestore, 'PROMPTS', prompt.id);
                batch.update(promptRef, {
                    order: index
                })
            })
            await batch.commit();
            await retrieveCustomPrompts(currentUser, true);
            setSnackbarOpen(true);
            setShowSnackbarUndo(false);
            setSnackbarMessage("Order of prompts updated!");
            setSnackbarSeverity('success');
        } catch (error) {
            console.error(error);
            setSnackbarOpen(true);
            setShowSnackbarUndo(false);
            setSnackbarMessage("An error occurred whilst re-ordering the prompts. Please try again later");
            setSnackbarSeverity('error');
        } finally {
            setLoading(false);
        }
    };

    const attemptDelete = async (promptId: string) => {
        setModalContent("Are you sure you wish to delete this prompt? This operation cannot be reversed");
        setModalTitle("Confirmation required");
        setOnProceed(() => {
            return async () => {
                await deletePrompt(promptId);
                await retrieveCustomPrompts(currentUser, true);
                setModalOpen(false);
            }
        });
        setProceedText("Proceed");
        setModalOpen(true);
    }
    const classes = useStyles();
    if (initialLoading) {
        return (
            <div style={{width: '100%', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
                <div style={{width: '50%'}}>
                    <Typography style={{textAlign: 'center'}}>
                        Loading prompts...
                    </Typography>
                    <LinearProgress style={{width: '100%'}} />
                </div>
            </div>
        )
    }
    return (
        <>
            <div className={classes.container}>
                <div style={{width: '100%', display: 'flex', justifyContent: 'center', marginTop: '5px'}}>
                    <Typography variant="h5">
                        Add your own custom prompts
                    </Typography>
                </div>
                {
                    prompts.length === 0 ?
                    <>
                        <Lottie isClickToPauseDisabled={true} options={{...defaultOptions, animationData: lawScalesAnimationData}} width={400} height={400} />
                        <div style={{width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '20px'}}>
                            <Typography variant="h6">
                                No custom prompts added yet
                            </Typography>
                        </div>
                    </> 
                    :
                    <div className={classes.listContainer}>
                        <DragDropContext onDragEnd={handleDragEnd}>
                            <Droppable droppableId="draggable-list">
                                {(provided) => (
                                    <div ref={provided.innerRef} {...provided.droppableProps}>
                                        <List>
                                            {prompts.map((prompt, index) => (
                                                <Draggable key={prompt.id} draggableId={prompt.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <ListItem
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            className={snapshot.isDragging ? classes.draggingListItem : 'prompt-draggable-item'} 
                                                        >
                                                            <ListItemAvatar>
                                                                <Avatar>
                                                                    <Help/>
                                                                </Avatar>
                                                            </ListItemAvatar>
                                                            <ListItemText primary={prompt.prompt} secondary={`Added: ${prompt.timeAddedStr}`} />
                                                            <IconButton edge="end" aria-label="delete" onClick={async () => await attemptDelete(prompt.id)}>
                                                                <Clear />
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
                    </div>
                }
                <div className={classes.buttonsContainer}>
                    <Button 
                        variant="contained" 
                        style={{marginRight: '5px' }} 
                        onClick={() => setAddPromptModalOpen(true)}
                        color="primary"
                    >
                        Add
                    </Button>
                    <Button 
                        disabled={!promptsModified} 
                        variant="contained" 
                        style={{marginLeft: '5px', marginRight: '5px' }}
                        onClick={saveModifiedPrompts}
                    >
                        Save
                    </Button>
                    <Button 
                        disabled={!promptsModified} 
                        variant="contained" 
                        color="secondary" 
                        style={{marginLeft: '5px' }}
                        onClick={resetPrompts}
                    >
                        Reset
                    </Button>
                </div>
            </div>
            <FormDialog
                open={addPromptModalOpen}
                setOpen={setAddPromptModalOpen}
                title='Add custom prompt'
                content='Enter your custom prompt below'
                handleProceed={addInputtedPrompt}
                handleCancel={() => setAddPromptModalOpen(false)}
                hasError={inputtedPromptHasError}
                setHasError={setInputtedPromptHasError}
                helperText={inputtedPromptHelperText}
                setHelperText={setInputtedPromptHelperText}
                proceedText='Add'
                cancelText='Cancel'
                contentPlaceholder='prompt'
            />
            <GenericSnackbar
                open={snackbarOpen}
                setOpen={setSnackbarOpen}
                showUndo={showSnackbarUndo}
                undo={snackbarUndo}
                message={snackbarMessage}
                severity={snackbarSeverity}
            />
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
            />
            <Backdrop className={classes.backdrop} open={loading}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </>
    );
};

export default CustomPromptsView;