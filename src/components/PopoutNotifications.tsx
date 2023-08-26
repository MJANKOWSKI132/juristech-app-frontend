import { Box, Button, Divider, Drawer, List, ListItem, ListItemIcon, ListItemText, Popover, Theme, Tooltip, Typography, makeStyles } from '@material-ui/core'
import React from 'react'
import { IInAppNotification } from '../models/in-app-notification';
import formatDate from '../utils/format-date';
import CloseIcon from '@material-ui/icons/Close';
import { Timestamp } from 'firebase/firestore';
import NotificationsOutlinedIcon from '@material-ui/icons/NotificationsOutlined';
import DeleteOutlineOutlinedIcon from '@material-ui/icons/DeleteOutlineOutlined';
import { Link, useHistory } from 'react-router-dom';
import Lottie from 'react-lottie';
import noNotificationsData from '../lottie/no-notifications.json';
import { defaultOptions } from '../utils/default-lottie-options';
import ErrorOutlinedIcon from '@material-ui/icons/ErrorOutlined';
interface PopoutNotificationsProps {
    notificationsMenuOpen: boolean;
    setNotificationsMenuOpen: (open: boolean) => void;
    notifications: IInAppNotification[];
    setNotificationToRead: (notificationId: string) => Promise<void>;
}

const useStyles = makeStyles((theme: Theme) => ({
    closeIcon: {
      marginRight: '15px',
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.6,
        transition: '0.4s'
      },
    },
    notificationItem: {
        '&:hover': {
            backgroundColor: theme.palette.background.default,
            transition: '0.2s'
        }
    },
    popoverContent: {
        padding: '8px',
    },
    trashIcon: {
        cursor: 'pointer',
        '&:hover': {
            opacity: 0.6,
            transition: '0.4s'
        }
    }
}));
  
const PopoutNotifications: React.FC<PopoutNotificationsProps> = ({ notificationsMenuOpen, setNotificationsMenuOpen, notifications,setNotificationToRead }) => {
    const classes = useStyles();

    const history = useHistory();

    return (
        <Drawer anchor="right" open={notificationsMenuOpen} onClose={() => setNotificationsMenuOpen(false)} PaperProps={{ style: { width: '50vw' } }}>
            <List>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Typography variant="h6" align="center" style={{ padding: '16px' }}>
                        Notifications
                    </Typography>
                    <Tooltip title="Close">
                        <CloseIcon className={classes.closeIcon} onClick={() => setNotificationsMenuOpen(false)} />
                    </Tooltip>
                </Box>
                <Divider />
                {
                    notifications && notifications.length > 0 ? 
                    notifications.map(notification => {
                        const date = notification.timeDispatched instanceof Timestamp ? notification.timeDispatched.toDate() : notification.timeDispatched;
                        return (
                            <ListItem key={notification.id} className={classes.notificationItem}>
                                <ListItemIcon>
                                    {notification.status === 'FAILED' ? <ErrorOutlinedIcon color='error' /> : <NotificationsOutlinedIcon />}
                                </ListItemIcon>
                                <ListItemText
                                    primary={
                                        <>
                                            {notification.content}
                                            {
                                                !!notification.link && 
                                                <Button 
                                                    variant='outlined' 
                                                    onClick={() => {
                                                        setNotificationsMenuOpen(false);
                                                        history.push(notification.link!)
                                                    }} 
                                                    style={{ marginLeft: '10px' }}
                                                >
                                                    View
                                                </Button>
                                            }
                                        </>
                                    }
                                    secondary={formatDate(date)}
                                />
                                <Tooltip title="Mark as read?">
                                    <DeleteOutlineOutlinedIcon onClick={async () => await setNotificationToRead(notification.id)} className={classes.trashIcon} />
                                </Tooltip>
                            </ListItem>
                        )
                    }) :
                    <Box width="100%" height="100%" display="flex" justifyContent="center" alignItems="center" flexDirection='column'>
                        <Lottie 
                            isClickToPauseDisabled={true} 
                            options={{...defaultOptions, animationData: noNotificationsData }} 
                            width={600} 
                        />
                        <Typography style={{ textAlign: 'center' }} variant='h6'>
                            No notifications yet
                        </Typography>
                    </Box>
                }
            </List>
        </Drawer>
    )
}

export default PopoutNotifications