import React, { useState, useEffect } from 'react';
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, ListSubheader, Tooltip } from '@material-ui/core';
import { History, InsertInvitationOutlined, PlusOneOutlined, SchoolOutlined, SettingsOutlined, Tune  } from '@material-ui/icons';
import InfoOutlinedIcon from '@material-ui/icons/InfoOutlined';
import ContactMailOutlinedIcon from '@material-ui/icons/ContactMailOutlined';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import {  makeStyles } from '@material-ui/core/styles';
import Divider from '@material-ui/core/Divider';
import IconButton from '@material-ui/core/IconButton';
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import ImageSearchOutlinedIcon from '@material-ui/icons/ImageSearchOutlined';
import HelpOutlineOutlinedIcon from '@material-ui/icons/HelpOutlineOutlined';
import QuestionAnswerOutlinedIcon from '@material-ui/icons/QuestionAnswerOutlined';
import TuneOutlinedIcon from '@material-ui/icons/TuneOutlined';
import ConditionalTooltip from './ConditionalTooltip';
import InfoText from './InfoText';
import { useAuth } from '../AuthProvider';
import { getIdTokenResult } from 'firebase/auth';
import { Timestamp, collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { firestore } from '../firebase';
import getAppID from '../utils/get-app-id';
import formatDate from '../utils/format-date';

const drawerWidth = 230;

interface SidebarProps {
    darkMode: boolean;
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
}

const useStyles = makeStyles((theme) => ({
    drawer: {
      width: drawerWidth,
      flexShrink: 0,
      whiteSpace: 'nowrap'
    },
    listItemText: {
        color: (props: SidebarProps) => (props.darkMode ? 'white' : 'black')
    },
    root: {
      display: 'flex',
    },
    drawerOpen: {
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
    },
    drawerClose: {
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
      }),
      overflowX: 'hidden',
      width: theme.spacing(7) + 1,
    },
    toolbar: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      padding: theme.spacing(0, 1),
      // necessary for content to be below app bar
      ...theme.mixins.toolbar,
    },
    content: {
      flexGrow: 1,
      padding: theme.spacing(3),
    },
    sidebarTab: {
      marginBottom: '2px',
      borderRadius: (props: SidebarProps) => (props.sidebarOpen ? '0px 5px 5px 0px' : '0px 0px 0px 0px') 
    },
    listSubheader: {
      backgroundColor: (props: SidebarProps) => (props.darkMode ? '#151A1D' : '#F7F8F9'),
      color: (props: SidebarProps) => (props.darkMode ? 'white' : 'black'),
      fontWeight: 'bold',
      textAlign: 'center'
    }
}));

const Sidebar: React.FC<SidebarProps> = ({ darkMode, sidebarOpen, setSidebarOpen }) => {
  const classes = useStyles({ darkMode, sidebarOpen, setSidebarOpen });
  const [sidebarManuallySet, setSidebarManuallySet] = useState(false);
  const [isPlusUser, setIsPlusUser] = useState(false);
  const [plusExpiryDate, setPlusExpiryDate] = useState<string | null>(null);

  const { user } = useAuth();
  
  const handleDrawerOpen = () => {
    if (sidebarManuallySet)
      return;
    setSidebarOpen(true);
  };

  const handleDrawerClose = () => {
    if (sidebarManuallySet)
      return;
    setSidebarOpen(false);
  };

  const areDatesWithinAWeekInSeconds = (date1: Date, date2: Date) => {
    const diffSeconds = Math.abs((date1.getTime() - date2.getTime()) / 1000);
    const secondsInAWeek = 7 * 24 * 60 * 60;
    return diffSeconds <= secondsInAWeek;
  }

  const addWeekToDate = (date: Date) => {
    return new Date(date.getTime() + (7 * 24 * 60 * 60 * 1000));
  }

  const fetchJurisTechPlusStatus = async () => {
    if (!user)
      return;
    const decodedToken = await getIdTokenResult(user, true);
    const stripeRole = decodedToken.claims.stripeRole;

    if (stripeRole === 'plus') {
      setIsPlusUser(true);
      return;
    }

    const currentDate = new Date();
    const oneWeekAgoNumber = currentDate.getTime() - (7 * 24 * 60 * 60 * 1000);
    const oneWeekAgoDate = new Date(oneWeekAgoNumber);
    const oneWeekAgoTimestamp = Timestamp.fromDate(oneWeekAgoDate);

    const appId = await getAppID(user);
    let q = query(
      collection(firestore, 'USERS', appId, 'REFERRED_BY'),
      where('referredDate', '>', oneWeekAgoTimestamp),
      limit(1)
    );
    let querySnapshot = await getDocs(q);
    if (querySnapshot.empty)
      return;
    const referralDoc = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))[0] as any;

    let dates = [] as Date[];
    const referredDate = (referralDoc.referredDate as Timestamp).toDate();
    dates.push(referredDate);

    // let newPlusDateExpiry = referredDate;
    // let newPlusDateExpiryNumber = newPlusDateExpiry.getTime() + (7 * 24 * 60 * 60 * 1000);
    // newPlusDateExpiry = new Date(newPlusDateExpiryNumber); 

    q = query(
      collection(firestore, 'USERS', appId, 'JOINED_USERS'),
      orderBy('timeJoined', 'asc')
    )
    querySnapshot = await getDocs(q);
    for (const dateTimestamp of querySnapshot.docs.map(doc => doc.data().timeJoined)) {
      dates.push((dateTimestamp as Timestamp).toDate());
    }

    dates = dates.sort((date1, date2) => date1.getTime() - date2.getTime());

    let newPlusDateExpiry = new Date();
    if (dates.length === 1) {
      newPlusDateExpiry = addWeekToDate(dates[0]);

    } else {
      newPlusDateExpiry = addWeekToDate(dates[0]);
      for (let i = 1; i < dates.length; ++i) {
        const currDate = dates[i];
        if (areDatesWithinAWeekInSeconds(currDate, newPlusDateExpiry)) {
          newPlusDateExpiry = addWeekToDate(newPlusDateExpiry);
        } else {
          newPlusDateExpiry = addWeekToDate(currDate);
        }
      }
    }
    const dateReferredStr = newPlusDateExpiry.toLocaleString('en-US', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    })
    setPlusExpiryDate(dateReferredStr);

    // if (!querySnapshot.empty) {
    //   if (querySnapshot.size === 1) {
    //     const joinedDoc = querySnapshot.docs.map(doc => ({
    //       id: doc.id,
    //       ...doc.data()
    //     }))[0] as any;
    //     const joinedDate = (joinedDoc.timeJoined as Timestamp).toDate();
    //     if (joinedDate > referredDate) {
    //       newPlusDateExpiry = joinedDate;
    //       let newPlusDateExpiryNumber = newPlusDateExpiry.getTime() + (7 * 24 * 60 * 60 * 1000);
    //       newPlusDateExpiry = new Date(newPlusDateExpiryNumber); 
    //     }
    //   } else {
    //     for (let i = 0; i < querySnapshot.size - 1; ++i) {

    //     }
    //   }
    // }

    // const dateReferredStr = newPlusDateExpiry.toLocaleString('en-US', {
    //   day: '2-digit',
    //   month: '2-digit',
    //   year: '2-digit'
    // })

    // const dateReferredStr = formatDate(newPlusDateExpiry);
    // setPlusExpiryDate(dateReferredStr);
  }

  useEffect(() => {
    fetchJurisTechPlusStatus();
  }, []);

  const location = useLocation();

  const isTabSelected = (route: string) => location.pathname === route;

  return (
    <Drawer 
      variant="permanent"
      className={clsx(classes.drawer, {
        [classes.drawerOpen]: sidebarOpen,
        [classes.drawerClose]: !sidebarOpen,
      })}
      classes={{
        paper: clsx({
          [classes.drawerOpen]: sidebarOpen,
          [classes.drawerClose]: !sidebarOpen,
        }),
      }}
      PaperProps={{
        style: {
          backgroundColor: darkMode ? '#151A1D' : '#F7F8F9'
        }
      }}
    >
      <Box display='flex' height='100%' flexDirection='column'>
        <Box flexGrow={1}>
          <Box className={classes.toolbar}>
            {
              sidebarOpen ?
              <Tooltip title="Keep closed">
                <IconButton onClick={() => {
                  setSidebarManuallySet(true);
                  setSidebarOpen(false);
                }}>
                  <ChevronLeftIcon />
                </IconButton>
              </Tooltip> :
              <Tooltip title="Keep open">
                <IconButton onClick={() => {
                  setSidebarManuallySet(true);
                  setSidebarOpen(true);
                }}>
                  <ChevronRightIcon />
                </IconButton>
              </Tooltip>
            }
          </Box>
          <Divider />
          <Box flexGrow={1} height='100%' onMouseEnter={handleDrawerOpen} onMouseLeave={handleDrawerClose}>
            <List>
              {
                sidebarOpen &&
                <>
                  <ListSubheader className={classes.listSubheader}>Analysis</ListSubheader>
                  <Divider />
                </>
              }
              <ConditionalTooltip placement="right" title='PDF Analysis' condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem style={{borderLeft: isTabSelected("/app/upload") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} button selected={isTabSelected("/app/upload")} className={classes.sidebarTab} component={Link} to="/app/upload">
                  <ListItemIcon classes={{root: classes.listItemText}}>
                    <ImageSearchOutlinedIcon />
                  </ListItemIcon>
                  <ListItemText classes={{primary: classes.listItemText}} primary="PDF Analysis" />
                </ListItem>
              </ConditionalTooltip>
              <ConditionalTooltip placement="right" title='Custom Prompts' condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem style={{borderLeft: isTabSelected("/app/prompts") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} selected={isTabSelected("/app/prompts")} className={classes.sidebarTab} button component={Link} to="/app/prompts">
                  <ListItemIcon classes={{root: classes.listItemText}}>
                    <HelpOutlineOutlinedIcon />
                  </ListItemIcon>
                  <ListItemText classes={{primary: classes.listItemText}} primary="Custom Prompts" />
                </ListItem>
              </ConditionalTooltip>
              <ConditionalTooltip placement="right" title='Analysis History' condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem style={{borderLeft: isTabSelected("/app/history") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/history")} button component={Link} to="/app/history">
                  <ListItemIcon classes={{root: classes.listItemText}}>
                    <History />
                  </ListItemIcon>
                  <ListItemText classes={{primary: classes.listItemText}} primary="Analysis History" />
                </ListItem>
              </ConditionalTooltip>
              {
                sidebarOpen &&
                <>
                  <ListSubheader className={classes.listSubheader}>Chat</ListSubheader>
                </>
              }
              <Divider />
              <ConditionalTooltip placement="right" title='Chat with PDF' condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem style={{borderLeft: isTabSelected("/app/chat") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/chat")} button component={Link} to="/app/chat">
                  <ListItemIcon classes={{root: classes.listItemText}}>
                    <QuestionAnswerOutlinedIcon />
                  </ListItemIcon>
                  <ListItemText classes={{primary: classes.listItemText}} primary="Chat with PDF" />
                </ListItem>
              </ConditionalTooltip>
            </List>
          </Box>
        </Box>
        <Box onMouseEnter={handleDrawerOpen} onMouseLeave={handleDrawerClose}>
          <List disablePadding>
            {
              (isPlusUser || plusExpiryDate) &&
              <ConditionalTooltip placement="right" title={`JurisTech Plus user ${!!plusExpiryDate ? `until ${plusExpiryDate}` : ''}`} condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem>
                  <ListItemIcon>
                    <SchoolOutlined />
                  </ListItemIcon>
                  <ListItemText primary="JurisTech Plus user" secondary={!!plusExpiryDate ? `until ${plusExpiryDate}` : ''} />
                </ListItem>
              </ConditionalTooltip>
            }
            <Divider />
            <ConditionalTooltip placement="right" title='Invite a Friend' condition={sidebarManuallySet && !sidebarOpen}>
              <ListItem style={{borderLeft: isTabSelected("/app/invite") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/invite")} button component={Link} to="/app/invite">
                <ListItemIcon classes={{root: classes.listItemText}}>
                  <InsertInvitationOutlined />
                </ListItemIcon>
                <ListItemText classes={{primary: classes.listItemText}} primary="Invite a Friend" />
              </ListItem>
            </ConditionalTooltip>
            <ConditionalTooltip placement="right" title='Settings' condition={sidebarManuallySet && !sidebarOpen}>
              <ListItem style={{borderLeft: isTabSelected("/app/settings") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/settings")} button component={Link} to="/app/settings">
                <ListItemIcon classes={{root: classes.listItemText}}>
                  <SettingsOutlined />
                </ListItemIcon>
                <ListItemText classes={{primary: classes.listItemText}} primary="Settings" />
              </ListItem>
            </ConditionalTooltip>
          </List>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
