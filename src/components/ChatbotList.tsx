import { Backdrop, Box, Button, Checkbox, CircularProgress, FormControlLabel, IconButton, LinearProgress, List, ListItem, ListItemAvatar, ListItemText, Theme, Tooltip, Typography, createStyles, darken, lighten, makeStyles } from '@material-ui/core'
import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { retrieveUserChatbots } from '../actions/retrieve-user-chatbots.action';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { ChatOutlined, DeleteOutlineOutlined, EditOutlined, ListOutlined, VisibilityOffOutlined, VisibilityOutlined } from '@material-ui/icons';
import formatDate from '../utils/format-date';
import showSnackbar from '../utils/show-snackbar';
import { doc, updateDoc } from 'firebase/firestore';
import { firestore } from '../firebase';
import ConditionalTooltip from './ConditionalTooltip';
import { useHistory, useLocation } from 'react-router-dom';
import { Actions } from '../types';
import CustomDialog from './CustomDialog';
import ChatbotView from './ChatbotView';
import authorisedRequest from '../utils/authorisedRequest';
import { IUserChatBot } from '../models/user-chatbot';
import { useAuth } from '../AuthProvider';
import Lottie from 'react-lottie';
import { defaultOptions } from '../utils/default-lottie-options';
import chatbotAnimationData from '../lottie/chatbot-animation.json';
import getAppID from '../utils/get-app-id';
import InfoText from './InfoText';

const useStyles = makeStyles((theme: Theme) => createStyles({
    chatbotListItem: {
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
        width: '95%',
        cursor: 'pointer'
    },
    backdrop: {
        zIndex: theme.zIndex.drawer + 1,
        color: '#fff',
    },
}))

const ChatbotList = () => {
    const classes = useStyles();
    const { chatbots, loading: chatbotsLoading } = useSelector((state: RootState) => state.usersChatbots);
    const { chatbots: numberOfChatbotsLeft } = useSelector((state: RootState) => state.completedProcesses);
    const { darkMode } = useSelector((state: RootState) => state.theme);

    const [loading, setLoading] = useState(false);
    const [showDetails, setShowDetails] = useState<boolean[]>([]);
    const [showFiles, setShowFiles] = useState(false);

    const [customDialogOpen, setCustomDialogOpen] = useState(false);
    const [customDialogContent, setCustomDialogContent] = useState('');
    const [customDialogTitle, setCustomDialogTitle] = useState('');
    const [onCustomDialogCancel, setOnCustomDialogCancel] = useState<() => void>(() => {});
    const [onCustomDialogProceed, setOnCustomDialogProceed] = useState<() => Promise<void>>(async () => {});
    const [customDialogProceedText, setCustomDialogProceedText] = useState('');

    // const [currentSelectedChatbotId, setCurrentSelectedChatbotId] = useState<string | null>(null);
    const [currentSelectedChatbot, setCurrentSelectedChatbot] = useState<IUserChatBot | null>(null);
    const [listChatMode, setListChatMode] = useState(false);

    const dispatch = useDispatch();

    const { user } = useAuth();

    const history = useHistory();
    const location = useLocation();

    useEffect(() => {
        if (!chatbots && !!user)
            dispatch<any>(retrieveUserChatbots(user, true));
    }, []);

    useEffect(() => {
        if (!!currentSelectedChatbot)
            return;
        const queryString = location.search;
        const params = new URLSearchParams(queryString);
        if (!params.has('selectedId'))
            return;
        const selectedId = params.get('selectedId');
        const matchingChatbot = chatbots?.find(chatbot => chatbot.id === selectedId);
        if (!!matchingChatbot)
            setCurrentSelectedChatbot(matchingChatbot)
        setListChatMode(false);
    }, [location])

    useEffect(() => {
        if (!chatbots)
            return;
        if (!currentSelectedChatbot) {
            const queryString = location.search;
            const params = new URLSearchParams(queryString);
            if (params.has('selectedId')) {
                const selectedId = params.get('selectedId');
                const matchingChatbot = chatbots?.find(chatbot => chatbot.id === selectedId);
                if (!!matchingChatbot)
                    setCurrentSelectedChatbot(matchingChatbot)
            }
        } else {
            const matchingChatbot = chatbots?.find(chatbot => chatbot.id === currentSelectedChatbot.id);
            if (!!matchingChatbot)
                setCurrentSelectedChatbot({
                    ...matchingChatbot
                })
        }
        setShowDetails(new Array(chatbots.length).fill(false));
    }, [chatbots])

    if (chatbotsLoading || numberOfChatbotsLeft === null) {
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

    if (!chatbots || chatbots.length === 0) {
        return (
            <Box display='flex' width='100%' height='calc(100vh - 64px)' alignItems='center' justifyContent='center' flexDirection='column'>
                <Lottie isClickToPauseDisabled={true} options={{...defaultOptions, animationData: chatbotAnimationData}} width={400} height={400} />
                <div style={{width: '50vw', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <Typography variant="h6" style={{ textAlign: 'center' }} gutterBottom>
                        No chatbots created yet
                    </Typography>
                    <Button 
                        onClick={() => history.push('/app/chatbot/create')}
                        variant="outlined"
                        style={{ maxWidth: '20vw', width: '20vw' }}
                    >
                        Create one now
                    </Button>
                </div>
            </Box> 
        )
    }

    const initateDeleteChatbot = (chatbot: IUserChatBot) => {
        if (chatbot.usage && chatbot.usage.length > 0) {
            showSnackbar("This chatbot is being used by JurisTech users currently and thus cannot be deleted. Set it to not available if you wish for it to no longer be used", 'error', false, 3000);
            return;
        }
        setCustomDialogContent(`Are you sure you want to delete the chatbot: ${chatbot.name}. This operation cannot be reversed`);
        setCustomDialogTitle('Confirmation required');
        setCustomDialogProceedText('Proceed');
        setOnCustomDialogCancel(() => {
            return () => setCustomDialogOpen(false)
        });
        setOnCustomDialogProceed(() => {
            return async () => {
                setCustomDialogOpen(false);
                await deleteChatbot(chatbot);
            }
        })
        setCustomDialogOpen(true);
    }

    const deleteChatbot = async (chatbot: IUserChatBot) => {
        if (!user)
            return;
        try {
            const appId = await getAppID(user);
            setLoading(true);

            await authorisedRequest({
                method: 'POST',
                url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/delete',
                data: {
                    chatbotId: chatbot.id,
                    appId
                }
            });
            dispatch({
                type: 'DELETE_USERS_CHATBOT_SUCCESS',
                id: chatbot.id
            } as Actions);
            dispatch({
                type: 'SET_COMPLETED_PROCESSES',
                chatbots: numberOfChatbotsLeft + 1
            } as Actions)
        } catch (error: any) {
            console.error(error);
            showSnackbar(`An error occurred whilst deleting the chatbot: ${chatbot.name}. Please try again later`, 'error', false, 3000);
        } finally {
            setLoading(false);
        }
    }

    const setQueryParams = (keyValuesToSet: { [key: string]: string }, ...keysToDelete: string[]) => {
        const params = new URLSearchParams(location.search);
        for (const [key, value] of Object.entries(keyValuesToSet)) {
            params.set(key, value);
        }
        for (const key of keysToDelete) {
            if (!params.has(key))
                continue;
            params.delete(key);
        }
        history.replace({ ...location, search: params.toString() });
    }

    const onCloseChatbot = () => {
        setCurrentSelectedChatbot(null);
        setListChatMode(false);
        setListChatMode(false);
        setQueryParams({}, 'selectedId');
    }

    return (
        <Box height='calc(100vh - 64px)' width='100%' display='flex' style={{ overflow: 'auto' }}>
            <Box width={!!currentSelectedChatbot ? '50%' : '100%'} marginTop='2vh'>
                <Typography style={{ textAlign: 'center', fontWeight: 200 }} variant="h6" gutterBottom>
                    Created chatbots
                </Typography>
                <List style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    {chatbots.map((chatbot, index) => (
                        <React.Fragment key={chatbot.id}>
                            <ListItem
                                onDoubleClick={() => {
                                    setQueryParams({ selectedId: chatbot.id })
                                    setCurrentSelectedChatbot(chatbots?.find(c => c.id === chatbot.id) ?? null);
                                }}
                                onClick={() => {
                                    const newElemValue = !showDetails[index];
                                    const newShowDetails = new Array(showDetails.length).fill(false);
                                    newShowDetails[index] = newElemValue;
                                    setShowDetails(newShowDetails);
                                    setShowFiles(newElemValue);
                                }}
                                className={classes.chatbotListItem} 
                            >
                                <ListItemAvatar>
                                    <ChatOutlined />
                                </ListItemAvatar>
                                <ListItemText primaryTypographyProps={{ noWrap: true, style: { overflow: 'hidden', textOverflow: 'ellipsis' } }} primary={chatbot.name} secondary={`Created: ${formatDate(chatbot.timeCreated)} -- ${chatbot.usage && chatbot.usage.length > 0 ? (chatbot.usage.length === 1 ? '1 usage' : `${chatbot.usage.length} usages`) : 'No usages'}`} />
                                <IconButton edge="end" aria-label="view" onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const newElemValue = !showDetails[index];
                                    const newShowDetails = new Array(showDetails.length).fill(false);
                                    newShowDetails[index] = newElemValue;
                                    setShowDetails(newShowDetails);
                                    setShowFiles(newElemValue);
                                }}>
                                    <Tooltip title={`${!!showDetails[index] ? 'Hide details' : 'Show details'}`}>
                                        {!!showDetails[index] ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                                    </Tooltip>
                                </IconButton>
                                <IconButton edge="end" aria-label="delete" onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setCurrentSelectedChatbot(chatbots?.find(c => c.id === chatbot.id) ?? null);
                                    setListChatMode(false);
                                    history.push(`/app/chatbot/list?selectedId=${chatbot.id}`)
                                }}>
                                    <Tooltip title="Edit">
                                        <EditOutlined />
                                    </Tooltip>
                                </IconButton>
                                <IconButton edge="end" aria-label="Show chats" onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onCloseChatbot();
                                    setCurrentSelectedChatbot(chatbots?.find(c => c.id === chatbot.id) ?? null);
                                    setShowDetails(new Array(chatbots.length).fill(false));
                                    setListChatMode(true);
                                }}>
                                    <Tooltip title="Show chats using this chatbot">
                                        <ListOutlined />
                                    </Tooltip>
                                </IconButton>
                                <IconButton edge="end" aria-label="delete" onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    initateDeleteChatbot(chatbot);
                                }}>
                                    <Tooltip title="Delete">
                                        <DeleteOutlineOutlined />
                                    </Tooltip>
                                </IconButton>
                            </ListItem>
                            {
                                showDetails[index] && 
                                <List style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '80%', marginTop: 0, marginBottom: 0, paddingTop: 0 }}>
                                    <ConditionalTooltip title={chatbot.calibrationMessage || ''} condition={!!chatbot.calibrationMessage}>
                                        <ListItem className={classes.chatbotListItem} style={{ cursor: 'default', height: '40px' }}>
                                            <ListItemText primaryTypographyProps={{ noWrap: true, style: { overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '12px' } }}>
                                                <strong style={{ fontSize: '13px'}}>Calibration message: </strong><span>{!!chatbot.calibrationMessage ? chatbot.calibrationMessage : 'None'}</span>
                                            </ListItemText>
                                        </ListItem>
                                    </ConditionalTooltip>
                                    <ListItem className={classes.chatbotListItem} style={{ cursor: 'default', height: '40px' }}>
                                            <ListItemText primaryTypographyProps={{ noWrap: true, style: { overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '12px' } }}>
                                                <strong style={{ fontSize: '13px'}}>Last modified: </strong><span>{formatDate(chatbot.timeLastModified)}</span>
                                            </ListItemText>
                                    </ListItem>
                                    <ListItem onClick={() => setShowFiles(prev => !prev)} className={classes.chatbotListItem} style={{ height: '40px' }}>
                                        <ListItemText primaryTypographyProps={{ noWrap: true, style: { overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '12px', textAlign: 'center' } }} primary='Files used' />
                                    </ListItem>
                                    {
                                        showFiles &&
                                        <List style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '80%', paddingTop: 0 }}>
                                            {
                                                chatbot.filesUsed.map(fileUsed => {
                                                    return (
                                                        <ListItem onClick={() => window.location.replace(fileUsed.url)} key={fileUsed.id} className={classes.chatbotListItem} style={{ height: '40px' }}>
                                                            <ListItemText secondaryTypographyProps={{ noWrap: true, style: { overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '12px', textAlign: 'center' } }} primaryTypographyProps={{ noWrap: true, style: { overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '12px', textAlign: 'center' } }} primary={fileUsed.name} secondary={<Typography style={{ color: '#8080ff', textDecoration: 'underline', textAlign: 'center', fontSize: '10px' }} onClick={() => window.location.replace(fileUsed.url)}>Link</Typography>} />
                                                        </ListItem>
                                                    )
                                                })
                                            }
                                        </List>
                                    }
                                </List>
                            }
                        </React.Fragment>
                    ))}
                </List>
                <InfoText 
                    isError={numberOfChatbotsLeft === 0} 
                    message={(numberOfChatbotsLeft !== null && numberOfChatbotsLeft > 0) ? `${numberOfChatbotsLeft} Custom Chatbot creation${numberOfChatbotsLeft > 1 ? 's' : ''} remaining` : (numberOfChatbotsLeft === 0 ? "You've reached your Custom Chatbot limit" : (numberOfChatbotsLeft === 0 ? "You have reached your Custom Chatbot limit" : `Unlimited Custom Chatbot creations remaining`))} 
                />
            </Box>
            {
                !listChatMode && !!currentSelectedChatbot &&
                <Box width='50%' borderLeft={darkMode ? '3px solid #161A1D' : '3px solid #E4E5E5'}>
                    <ChatbotView 
                        chatbot={currentSelectedChatbot} 
                        onClose={onCloseChatbot}
                    />
                </Box>
            }
            {
                listChatMode && !!currentSelectedChatbot &&
                <Box width='50%' marginTop='2vh' borderLeft={darkMode ? '3px solid #161A1D' : '3px solid #E4E5E5'}>
                    <Typography style={{ textAlign: 'center' }} variant="h6" gutterBottom>
                        Chats created from: {currentSelectedChatbot.name}
                    </Typography>
                    {
                        !!currentSelectedChatbot.usage && currentSelectedChatbot.usage.length > 0 ?
                        <List style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            {
                                currentSelectedChatbot.usage?.map((usage, index) => {
                                    return (
                                        <ListItem key={usage.id}
                                            style={{ cursor: 'default' }}
                                            className={classes.chatbotListItem} 
                                        >
                                            <ListItemText primaryTypographyProps={{ noWrap: true, style: { overflow: 'hidden', textOverflow: 'ellipsis' } }} primary={usage.title} secondary={`Created: ${!!usage.timeCreated ? formatDate(usage.timeCreated) : 'Unknown'} by ${!!usage.username ? usage.username : 'Anonymous user'}`} />
                                        </ListItem>
                                    )
                                })
                            }
                        </List> :
                        <Box display='flex' justifyContent='center' alignItems='center' height='100%'>
                            <Typography style={{ textAlign: 'center' }} variant="body2" gutterBottom>
                                No chats created from this chatbot yet!
                            </Typography>
                        </Box>
                    }
                </Box>
            }
            {
                customDialogOpen &&
                <CustomDialog 
                    open={customDialogOpen} 
                    content={customDialogContent} 
                    title={customDialogTitle} 
                    setOpen={setCustomDialogOpen}
                    onCancel={onCustomDialogCancel}
                    proceedText={customDialogProceedText}
                    onProceed={async () => {
                        if (onCustomDialogProceed)
                            await onCustomDialogProceed();
                    }}
                />
            }
            <Backdrop className={classes.backdrop} open={loading}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </Box>
    )
}

export default ChatbotList