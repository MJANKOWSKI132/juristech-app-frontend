import React, { FC, useState, useEffect } from 'react';
import { DragDropContext, Draggable, Droppable, DropResult } from 'react-beautiful-dnd';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemText from '@material-ui/core/ListItemText';
import { Avatar, Button, ListItemAvatar, Typography, makeStyles } from '@material-ui/core';
import { Help } from '@material-ui/icons';
import '../index.css';
import FormDialog from './FormDialog';
import { Color } from '@material-ui/lab';
import GenericSnackbar from './GenericSnackbar';
import Lottie from 'react-lottie';
import lawScalesAnimationData from '../lottie/law-scales.json';
import { defaultOptions } from '../utils/default-lottie-options';
interface ListItemData {
  id: string;
  primary: string;
  secondary: string;
}

interface CustomPromptsViewProps {
  onReorder: (items: ListItemData[]) => void;
}

const useStyles = makeStyles({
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
    }
});

const CustomPromptsView: FC<CustomPromptsViewProps> = ({ onReorder }) => {
  const [items, setItems] = useState<ListItemData[]>([
    {
        id: "1",
        primary: "primary1",
        secondary: "secondary1"
    },
    {
        id: "2",
        primary: "primary2",
        secondary: "secondary2"
    }
  ])
  const [addPromptModalOpen, setAddPromptModalOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<Color>('success');
  const [showSnackbarUndo, setShowSnackbarUndo] = useState(false);
  const [snackbarUndo, setSnackbarUndo] = useState<() => void>(() => {});

  useEffect(() => {
    let newItems = [] as ListItemData[];
    for (let i = 1; i <= 20; ++i) {
        newItems.push({
            id: `${i}`,
            primary: `primaryprimaryprimaryprimaryprimaryprimaryprimaryprimary${i}`,
            secondary: `secondarysecondarysecondarysecondarysecondarysecondarysecondarysecondarysecondary${i}`
        })
    }
    setItems([])
  }, []);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return; // Not dropped in a valid location

    const reorderedItems = Array.from(items);
    const [reorderedItem] = reorderedItems.splice(result.source.index, 1);
    reorderedItems.splice(result.destination.index, 0, reorderedItem);

    setItems(reorderedItems);
    onReorder(reorderedItems);
  };

  const addPrompt = (prompt: string) => {
    setSnackbarOpen(true);
    setShowSnackbarUndo(true);
    setSnackbarUndo(() => {
        console.log("Undo clicked!");
    })
    setSnackbarMessage("Snackbar messsage here 1");
    setSnackbarSeverity('success');
    setAddPromptModalOpen(false);
  }

  const classes = useStyles();
  return (
    <>
        <div className={classes.container}>
            <div style={{width: '100%', display: 'flex', justifyContent: 'center', marginTop: '5px'}}>
                <Typography variant="h5">
                    Add your own custom prompts
                </Typography>
            </div>
            {
                items.length === 0 ?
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
                                        {items.map((item, index) => (
                                            <Draggable key={item.id} draggableId={item.id} index={index}>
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
                                                        <ListItemText primary={item.primary} secondary={item.secondary} />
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
                >
                    Add
                </Button>
                <Button 
                    disabled={true} 
                    variant="contained" 
                    color="primary" 
                    style={{marginLeft: '5px' }}
                    onClick={() => {}}
                >
                    Save
                </Button>
                <Button 
                    disabled={true} 
                    variant="contained" 
                    color="primary" 
                    style={{marginLeft: '5px' }}
                    onClick={() => {}}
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
            handleProceed={addPrompt}
            handleCancel={() => setAddPromptModalOpen(false)}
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
    </>
  );
};

export default CustomPromptsView;