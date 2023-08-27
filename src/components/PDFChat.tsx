import { Box, Button, Grid, List, ListItem, ListItemIcon, ListItemText, Theme, createStyles, darken, fade, lighten, makeStyles } from '@material-ui/core';
import React, { useState, useEffect } from 'react'
import Upload from './Upload';
import { AddOutlined, QuestionAnswerOutlined } from '@material-ui/icons';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    listItemHover: {
      '&:hover': {
        backgroundColor: theme.palette.type === 'dark' ?  `${darken(theme.palette.background.default, 0.3)} !important` : `${theme.palette.action.selected} !important`,
        transition: '0.4s'
      },
      borderRadius: '10px',
      marginBottom: '5px',
      marginRight: '5px',
      marginLeft: '5px',
      backgroundColor: theme.palette.type === 'dark'
        ? `${theme.palette.action.selected} !important`
        : lighten(theme.palette.action.selected, 0.5) + ' !important',
    }
  }),
);

interface IChat {
    title: string;
}

const PDFChat: React.FC = () => {
    const [currentSelectedChatIndex, setCurrentSelectedChatIndex] = useState(-1);
    const classes = useStyles();
    const [chatHistory, setChatHistory] = useState<IChat[]>([]);

    useEffect(() => {
        setChatHistory(prev => {
            const newChatHistory = [] as IChat[];
            for (let i = 1; i <= 100; ++i) {
                newChatHistory.push({
                    title: `Chat ${i}`
                })
            }
            return newChatHistory;
        })
    }, [])

    return (
        <Grid container>
            <Grid item xs={3}>
                <Box height='calc(100vh - 64px)' width='100%' borderRight='1px solid #fff'>
                    <Box width="100%" display="flex" flexDirection="column" justifyContent="center" alignItems="center" marginTop="10px">
                        <Button 
                            onClick={() => console.log('Button clicked')}
                            startIcon={<AddOutlined />}
                            variant="outlined"
                        >
                            New chat
                        </Button>
                    </Box>
                    <Box overflow='auto' height='calc(100vh - 64px)' marginRight='5px'>
                        <List style={{marginRight: '8px'}}>
                                {
                                    chatHistory.map((chat, index) => {
                                    return (
                                        <ListItem 
                                            onClick={() => {
                                                console.log('List item clicked!')
                                            }} 
                                            button 
                                            selected={index === currentSelectedChatIndex}
                                            className={classes.listItemHover}
                                            key={index}
                                        >
                                            <ListItemIcon>
                                                <QuestionAnswerOutlined />
                                            </ListItemIcon>
                                            <ListItemText 
                                                primary={chat.title} 
                                            />
                                        </ListItem>
                                    )
                                    })
                                }
                        </List>
                    </Box>
                </Box>
            </Grid>
            <Grid item xs={9}>
                <Box height='100vh' width='100%' display='flex' justifyContent='center' alignItems='center'>
                    <Upload paddingHorizontal='5vw' setFile={files => console.log(files)} dropFileText='Drag and drop case study to start chat' />
                </Box>
            </Grid>
        </Grid>
    )
}

export default PDFChat;