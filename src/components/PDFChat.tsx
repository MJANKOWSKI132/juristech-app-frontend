import { Box, Button, Grid, List, ListItem, ListItemIcon, ListItemText, TextField, Theme, Tooltip, createStyles, darken, fade, lighten, makeStyles } from '@material-ui/core';
import React, { useState, useEffect } from 'react'
import Upload from './Upload';
import { AddOutlined, QuestionAnswerOutlined, SendOutlined } from '@material-ui/icons';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    listItemHover: {
      '&:hover': {
        backgroundColor: theme.palette.type === 'dark' ?  `${darken(theme.palette.background.default, 0.5)}` : `${theme.palette.action.selected}`,
        transition: '0.4s'
      },
      borderRadius: '10px',
      marginBottom: '5px',
      marginRight: '5px',
      marginLeft: '5px',
      backgroundColor: theme.palette.type === 'dark'
        ? `${darken(theme.palette.background.default, 0.2)}`
        : lighten(theme.palette.action.selected, 0.5),
    },
    sendIcon: {
        '&:hover': {
            opacity: 0.6,
            transition: '0.3s'
        }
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
    const [userTypedMessage, setUserTypedMessage] = useState('');

    const { darkMode } = useSelector((root: RootState) => root.theme);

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
            <Grid item xs={2}>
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
                                                console.log(currentSelectedChatIndex);
                                                setCurrentSelectedChatIndex(index)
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
            <Grid item xs={10}>
                <Box height='calc(100vh - 64px)' width='100%' display='flex' justifyContent='center' alignItems='center' flexDirection='column'>
                    <Upload paddingHorizontal='15vw' setFile={files => console.log(files)} dropFileText='Drag and drop case study to start chat' />
                    <TextField 
                        onKeyDown={e => console.log(e)} 
                        multiline 
                        value={userTypedMessage} 
                        onChange={e => setUserTypedMessage(e.target.value)} 
                        fullWidth 
                        placeholder="Send a message" 
                        style={{
                            marginBottom: '15px',
                            width: '98%',
                            borderRadius: '20px',
                            backgroundColor: darkMode ? '#161A1D' : '#F7F8F9',
                            padding: '10px'
                        }}
                        InputProps={{
                            endAdornment:
                                <Tooltip title="Send">
                                    <SendOutlined style={{cursor: 'pointer'}} onClick={e => console.log(e)} className={classes.sendIcon} />
                                </Tooltip> 
                        }} 
                    />
                </Box>
            </Grid>
        </Grid>
    )
}

export default PDFChat;