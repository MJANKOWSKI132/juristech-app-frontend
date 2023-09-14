import { Avatar, Box, List, ListItem, ListItemIcon, ListItemText, TextField, Theme, Tooltip, Typography, createStyles, makeStyles } from '@material-ui/core'
import { EmailOutlined } from '@material-ui/icons';
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { deepPurple } from '@material-ui/core/colors';
import formatDate from '../utils/format-date';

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
    }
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
                                        <Tooltip title="Send">
                                            <EmailOutlined style={{cursor: 'pointer'}} onClick={async _ => {
                                                console.log("Send email clicked!")
                                            }} className={classes.sendIcon} />
                                        </Tooltip>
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
                    <Box width='50%' height='50vh' alignItems='center' display='flex' justifyContent='center'>
                        Invite link + Stats section
                    </Box>
                </Box>
            </Box>
        </Box>
    )
}

export default InviteFriend