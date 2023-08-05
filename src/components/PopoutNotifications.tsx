import { Box, Divider, Drawer, List, ListItem, ListItemIcon, ListItemText, Popover, Theme, Tooltip, Typography, makeStyles } from '@material-ui/core'
import React from 'react'
import NotificationsIcon from '@material-ui/icons/Notifications';
import { IInAppNotification } from '../models/in-app-notification';
import formatDate from '../utils/format-date';
import CloseIcon from '@material-ui/icons/Close';
import DeleteIcon from '@material-ui/icons/Delete';
import { Timestamp } from 'firebase/firestore';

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
                {notifications.map(notification => {
                    const date = notification.timeDispatched instanceof Timestamp ? notification.timeDispatched.toDate() : notification.timeDispatched;
                    return (
                        <ListItem key={notification.id} className={classes.notificationItem}>
                            <ListItemIcon>
                                <NotificationsIcon />
                            </ListItemIcon>
                            <ListItemText
                                primary={notification.content}
                                secondary={formatDate(date)}
                            />
                            <Tooltip title="Mark as read?">
                                <DeleteIcon onClick={async () => await setNotificationToRead(notification.id)} className={classes.trashIcon} />
                            </Tooltip>
                        </ListItem>
                    )
                })}
            </List>
        </Drawer>
    )
}

export default PopoutNotifications