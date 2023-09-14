import { Avatar, Box, IconButton, InputAdornment, List, ListItem, ListItemIcon, ListItemText, TextField, Theme, Tooltip, Typography, createStyles, makeStyles } from '@material-ui/core'
import { EmailOutlined, FileCopyOutlined } from '@material-ui/icons';
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { deepPurple } from '@material-ui/core/colors';
import formatDate from '../utils/format-date';
import { useAuth } from '../AuthProvider';
import showSnackbar from '../utils/show-snackbar';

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
        '&:hover $notchedOutline': {
            border: '0px'
        },
        '& $focused $notchedOutline': {
            border: '0px'
        },
        backgroundColor: theme.palette.background.paper,
        cursor: 'pointer'
    },
    notchedOutline: {
        border: '0px'
    },
    focused: {},
    input: {
        color: 'blue',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        cursor: 'pointer'
    },
  }),
);

interface IInvitedUser {
    id: string;
    email: string;
    status: 'INVITED' | 'JOINED',
    timeInvitedStr?: string;
    timeJoinedStr?: string;
};

const InviteFriend: React.FC = () => {
    const classes = useStyles();
    
    const { darkMode } = useSelector((state: RootState) => state.theme);
    const { user } = useAuth();

    const [fakeUsers, setFakeUsers] = useState<IInvitedUser[]>([]);

    useEffect(() => {
        setFakeUsers([
            {
                id: "1",
                email: "michael1@email.com",
                status: 'INVITED',
                timeInvitedStr: formatDate(new Date())
            },
            {
                id: "2",
                email: "michael2@email.com",
                status: 'INVITED',
                timeInvitedStr: formatDate(new Date())
            },
            {
                id: "3",
                email: "michael3@email.com",
                status: 'JOINED',
                timeJoinedStr: formatDate(new Date())
            },
            {
                id: "4",
                email: "michael4@email.com",
                status: 'JOINED',
                timeJoinedStr: formatDate(new Date())
            },
            {
                id: "5",
                email: "michael5@email.com",
                status: 'JOINED',
                timeJoinedStr: formatDate(new Date())
            },
            {
                id: "6",
                email: "michael6@email.com",
                status: 'JOINED',
                timeJoinedStr: formatDate(new Date())
            },
        ])
    }, []);

    return (
        <Box display='flex' flexDirection='column' justifyContent='center' alignItems='center' width='100%' height='calc(100vh - 64px)'>
            <Box height='80vh'>
                <Box>
                    <Typography style={{ textAlign: 'center' }} variant='h4'>Invite friends for free access to JurisTech Plus for One Week!</Typography>
                    <Typography style={{ textAlign: 'center', marginTop: '10px', fontSize: '13px' }}>For each friend that joins, we'll give you both a week of JurisTech Plus completely free!</Typography>
                </Box>
                <Box display='flex' width='100%'>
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
                                        console.log("Enter clicked!")
                                    }
                                }}
                                variant='outlined'
                                multiline 
                                value={""} 
                                onChange={e => console.log(e)} 
                                placeholder="Friend's email address" 
                                style={{
                                    width: '100%',
                                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08)'
                                }}
                                InputProps={{
                                    endAdornment:
                                        <InputAdornment position="end">
                                            <Tooltip title="Send">
                                                <EmailOutlined style={{cursor: 'pointer'}} onClick={async _ => {
                                                    console.log("Send email clicked!")
                                                }} className={classes.sendIcon} />
                                            </Tooltip>
                                        </InputAdornment>
                                }} 
                            />
                        </Box>
                        <Box width='100%' marginTop='10px'>
                            <Typography variant='h6'>
                                Invited
                            </Typography>
                            <List style={{ overflowY: 'auto', height: '20vh' }}>
                                {
                                    fakeUsers.map((fakeUser, index) => {
                                        return (
                                            <ListItem key={fakeUser.id} className={classes.invitedFriendListItem}>
                                                <Avatar className={classes.purple}>{index}</Avatar>
                                                <ListItemText style={{ marginLeft: '20px' }} primary={fakeUser.email} secondary={`Invited: ${fakeUser.timeInvitedStr}`}>

                                                </ListItemText>
                                            </ListItem>
                                        )
                                    })
                                }
                            </List>
                        </Box>
                        <Box width='100%' marginTop='20px'>
                            <Typography variant='h6'>
                                Joined
                            </Typography>
                            <List style={{ overflowY: 'auto', height: '20vh' }}>
                                {
                                    fakeUsers.map((fakeUser, index) => {
                                        return (
                                            <ListItem key={fakeUser.id} className={classes.invitedFriendListItem}>
                                                <Avatar className={classes.purple}>{index}</Avatar>
                                                <ListItemText style={{ marginLeft: '20px' }} primary={fakeUser.email} secondary={`Joined: ${fakeUser.timeJoinedStr}`}>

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
                                    onClick={() => {
                                        showSnackbar('Invite link copied to clipboard', 'success', false, 2000);
                                    }}
                                    InputProps={{
                                        readOnly: true,
                                        classes: {
                                            root: classes.root,
                                            notchedOutline: classes.notchedOutline,
                                            focused: classes.focused,
                                            input: classes.input,
                                        },
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => {
                                                    showSnackbar('Invite link copied to clipboard', 'success', false, 2000);
                                                }} edge="end">
                                                    <FileCopyOutlined />
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Tooltip>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    )
}

export default InviteFriend