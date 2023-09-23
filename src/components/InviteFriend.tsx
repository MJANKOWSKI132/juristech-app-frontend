import { Avatar, Backdrop, Box, CircularProgress, IconButton, InputAdornment, LinearProgress, List, ListItem, ListItemIcon, ListItemText, TextField, Theme, Tooltip, Typography, createStyles, makeStyles } from '@material-ui/core'
import { EmailOutlined, FileCopyOutlined } from '@material-ui/icons';
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { deepPurple } from '@material-ui/core/colors';
import formatDate from '../utils/format-date';
import { useAuth } from '../AuthProvider';
import showSnackbar from '../utils/show-snackbar';
import { httpsCallable } from 'firebase/functions';
import { firestore, functions } from '../firebase';
import { Timestamp, collection, getDocs } from 'firebase/firestore';
import getAppID from '../utils/get-app-id';
import { User } from 'firebase/auth';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    sendIcon: {
        '&:hover': {
            opacity: 0.6,
            transition: '0.3s'
        }
    },
    purple: {
        color: theme.palette.getContrastText(deepPurple[500]),
        backgroundColor: deepPurple[500],
    },
    invitedFriendListItem: {
        opacity: 1,
        '&:hover': {
            transition: '0.3s',
            backgroundColor: theme.palette.action.hover
        },
        borderBottom: `1px solid ${theme.palette.grey[500]}`
    },
    root: {
        backgroundColor: theme.palette.background.paper,
        cursor: 'pointer'
    },
    focused: {},
    input: {
        color: 'blue',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        cursor: 'pointer'
    },
    backdrop: {
        zIndex: theme.zIndex.drawer + 1,
        color: '#fff',
    }
  }),
);

interface IReferredUser {
    id: string;
    email: string;
    timeStr: string;
};

const InviteFriend: React.FC = () => {
    const classes = useStyles();
    
    const { darkMode } = useSelector((state: RootState) => state.theme);
    const { freePdfChatAddOn, freePdfChatMessageAddOn, freeCaseStudyAnalysisAddOn } = useSelector((state: RootState) => state.completedProcesses)
    const { user } = useAuth();

    const [referredUsers, setReferredUsers] = useState<IReferredUser[]>([]);
    const [joinedUsers, setJoinedUsers] = useState<IReferredUser[]>([]);

    const [referredEmail, setReferredEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(false);

    const fetchInvitationInformation = async () => {
        if (!user)
            return;
        setInitialLoading(true);
        try {
            const appId = await getAppID(user)
            const referredUserDocRefs = await getDocs(collection(firestore, 'USERS', appId, 'REFERRED_USERS'));
            setReferredUsers(referredUserDocRefs.docs.map(doc => {
                const docData = doc.data();
                return {
                    id: doc.id,
                    email: docData.email,
                    timeStr: formatDate((docData.timeReferred as Timestamp).toDate())
                }
            }))
            const joinedUserDocRefs = await getDocs(collection(firestore, 'USERS', appId, 'JOINED_USERS'));
            setJoinedUsers(joinedUserDocRefs.docs.map(doc => {
                const docData = doc.data();
                return {
                    id: doc.id,
                    email: docData.email,
                    timeStr: formatDate((docData.timeJoined as Timestamp).toDate())
                }
            }))
        } catch (error: any) {
            console.error(error);
            showSnackbar('An error occurred whilst retrieving invitation information. Please try again later', 'error', false, 3000);
        } finally {
            setInitialLoading(false);
        }
    }
    useEffect(() => {
        fetchInvitationInformation()
    }, []);

    const sendReferralEmail = async () => {
        if (!user)
            return;
        if (user.email === referredEmail) {
            showSnackbar('You cannot refer yourself', 'error', false, 3000);
            return;
        }
        setLoading(true);
        try {
            const origValue = referredEmail;
            const { data } = await httpsCallable(functions, 'sendReferralEmail')({
                referredEmail
            });
            const returnedData = data as any;
            setReferredUsers([...referredUsers, {
                id: returnedData.id,
                email: returnedData.email,
                timeStr: formatDate((returnedData.timeReferred as Timestamp).toDate())
            }])
            showSnackbar(`Successfully referred ${origValue}`, 'success', false, 3000);
            setReferredEmail('');
        } catch (error: any) {
            console.error(error);
            showSnackbar('An error occurred whilst referring this user. Please try again later', 'error', false, 3000);
        } finally {
            setLoading(false);
        }
    }

    const handleCopy = () => {
        const textArea = document.createElement('textarea');
        textArea.value = `${window.location.origin}/app/register?referrer=${user!.email}`;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showSnackbar('Invite link copied to clipboard', 'success', false, 2000);
    }

    if (initialLoading) {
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
    return (
        <Box display='flex' flexDirection='column' justifyContent='center' alignItems='center' width='100%' height='calc(100vh - 64px)'>
            <Box height='80vh' width='80%'>
                <Box>
                    <Typography style={{ textAlign: 'center' }} variant='h5'>Invite a friend and we'll give both of you {freeCaseStudyAnalysisAddOn} Free Case Study Analyses, {freePdfChatAddOn} Free PDF Chats and {freePdfChatMessageAddOn} PDF Chat messages!</Typography>
                </Box>
                <Box display='flex' width='100%' marginTop='20px'>
                    <Box width='50%' height='50vh' display='flex' flexDirection='column' marginTop='10px'>
                        <Box width='100%'>
                            <Typography variant='h6' gutterBottom>
                                Send email invites
                            </Typography>
                            <TextField 
                                onKeyDown={async e => {
                                    if (e.keyCode === 13) {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        await sendReferralEmail();
                                    }
                                }}
                                variant='outlined'
                                multiline 
                                value={referredEmail} 
                                onChange={e => setReferredEmail(e.target.value)} 
                                placeholder="Friend's email address" 
                                style={{
                                    width: '100%',
                                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08)'
                                }}
                                InputProps={{
                                    endAdornment:
                                        <InputAdornment position="end">
                                            <Tooltip title="Send">
                                                <EmailOutlined style={{cursor: 'pointer'}} onClick={async e => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    await sendReferralEmail();
                                                }} className={classes.sendIcon} />
                                            </Tooltip>
                                        </InputAdornment>
                                }} 
                            />
                        </Box>
                        <Box width='100%' marginTop='10px'>
                            <Typography variant='h6'>
                                Referred ({referredUsers.length})
                            </Typography>
                            <List style={{ overflowY: 'auto', height: '40vh' }}>
                                {
                                    referredUsers.map((referredUser, index) => {
                                        return (
                                            <ListItem key={referredUser.id} className={classes.invitedFriendListItem}>
                                                <Avatar className={classes.purple}>{index + 1}</Avatar>
                                                <ListItemText style={{ marginLeft: '20px' }} primary={referredUser.email} secondary={`Referred: ${referredUser.timeStr}`}>

                                                </ListItemText>
                                            </ListItem>
                                        )
                                    })
                                }
                            </List>
                        </Box>
                    </Box>
                    <Box width='50%' height='50vh' display='flex' flexDirection='column' marginTop='10px' marginLeft='50px'>
                        <Box width='100%'>
                            <Typography variant='h6' gutterBottom>
                                Your invite link (click to copy)
                            </Typography>
                            <Tooltip title="Copy">
                                <TextField
                                    variant="outlined"
                                    value={`${window.location.origin}/app/register?referrer=${user!.email}`}
                                    fullWidth
                                    style={{ border: '0px' }}
                                    onClick={e => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleCopy();
                                    }}
                                    InputProps={{
                                        readOnly: true,
                                        classes: {
                                            root: classes.root,
                                            focused: classes.focused,
                                            input: classes.input,
                                        },
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={e => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleCopy()
                                                }} edge="end">
                                                    <FileCopyOutlined />
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Tooltip>
                        </Box>
                        <Box width='100%' marginTop='10px'>
                            <Typography variant='h6'>
                                Joined ({joinedUsers.length})
                            </Typography>
                            <List style={{ overflowY: 'auto', height: '40vh' }}>
                                {
                                    joinedUsers.map((joinedUser, index) => {
                                        return (
                                            <ListItem key={joinedUser.id} className={classes.invitedFriendListItem}>
                                                <Avatar className={classes.purple}>{index + 1}</Avatar>
                                                <ListItemText style={{ marginLeft: '20px' }} primary={joinedUser.email} secondary={`Joined: ${joinedUser.timeStr}`}>

                                                </ListItemText>
                                            </ListItem>
                                        )
                                    })
                                }
                            </List>
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Backdrop className={classes.backdrop} open={loading}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </Box>
    )
}

export default InviteFriend