import React, { FC, useState } from 'react';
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

interface DraggableListProps {
  onReorder: (items: ListItemData[]) => void;
}

const useStyles = makeStyles({
    draggingListItem: {
        opacity: 0.6
    },
    title: {
        flexGrow: 1,
        textAlign: 'center'
    }
});

const DraggableList: FC<DraggableListProps> = ({ onReorder }) => {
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
    <div style={{width: '100%', height: '100vh', overflowY: 'auto', display: 'flex', justifyContent: 'center', marginTop: '10px'}}>
        <div style={{width: '100%', paddingLeft: '10px', paddingRight: '10px'}}>
            <Typography variant="h6" className={classes.title}>
                Add your own custom prompts
            </Typography>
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
            <div style={{width: '100%', display: 'flex', justifyContent: 'center', marginTop: '10px'}}>
                <Button 
                    variant="contained" 
                    style={{marginRight: '5px' }} 
                    onClick={() => {}}
                >
                    Add custom
                </Button>
                <Button 
                    disabled={true} 
                    variant="contained" 
                    color="primary" 
                    style={{marginLeft: '5px' }}
                    onClick={() => {}}
                >
                    Remove custom
                </Button>
            </div>
        </div>
    </div>
  );
};

export default DraggableList;