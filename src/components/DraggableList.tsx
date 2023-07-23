import React, { FC, useState, useEffect } from 'react';
import { DragDropContext, Draggable, Droppable, DropResult } from 'react-beautiful-dnd';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemText from '@material-ui/core/ListItemText';
import { Avatar, Button, ListItemAvatar, Typography, makeStyles } from '@material-ui/core';
import { Help } from '@material-ui/icons';
import '../index.css';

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
    title: {
        marginTop: '5px',
        textAlign: 'center'
    },
    container: {
        // Set a fixed height for the parent container to prevent buttons from moving
        height: 'calc(100vh - 60px)', // Adjust the height as needed, 60px is the height of the header (if you have one)
        display: 'flex',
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
        width: '100vw'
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

  useEffect(() => {
    let newItems = [] as ListItemData[];
    for (let i = 1; i <= 20; ++i) {
        newItems.push({
            id: `${i}`,
            primary: `primaryprimaryprimaryprimaryprimaryprimaryprimaryprimary${i}`,
            secondary: `secondarysecondarysecondarysecondarysecondarysecondarysecondarysecondarysecondary${i}`
        })
    }
    setItems(newItems)
  }, []);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return; // Not dropped in a valid location

    const reorderedItems = Array.from(items);
    const [reorderedItem] = reorderedItems.splice(result.source.index, 1);
    reorderedItems.splice(result.destination.index, 0, reorderedItem);

    setItems(reorderedItems);
    onReorder(reorderedItems);
  };

  const classes = useStyles();
  return (
    <div className={classes.container}>
        <Typography variant="h6" className={classes.title}>
            Add your own custom prompts
        </Typography>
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
        <div className={classes.buttonsContainer}>
            <Button 
                variant="contained" 
                style={{marginRight: '5px' }} 
                onClick={() => {}}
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
  );
};

export default CustomPromptsView;