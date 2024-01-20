import React, { useState } from 'react';
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, ListSubheader, Tooltip } from '@material-ui/core';
import { ChatOutlined, History, InsertInvitationOutlined, ListOutlined, PlusOneOutlined, SchoolOutlined, SettingsOutlined, Tune  } from '@material-ui/icons';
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
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import FindInPageOutlinedIcon from '@material-ui/icons/FindInPageOutlined';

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
      justifyContent: 'space-between',
      // necessary for content to be below app bar
      padding: theme.spacing(0, 1),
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
  const { isPlusUser, plusExpiryDate } = useSelector((state: RootState) => state.completedProcesses)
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
        <Box flexGrow={1} display='flex' flexDirection='column'>
          <Box className={classes.toolbar}>
            {sidebarOpen && <img height="52px" width='40px' src={darkMode ? '/dark-mode-logo.png' : '/light-mode-logo.png'} alt="Logo" />}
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
              <ConditionalTooltip placement="right" title='Create chatbot' condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem style={{borderLeft: isTabSelected("/app/chatbot/create") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} selected={isTabSelected("/app/chatbot/create")} className={classes.sidebarTab} button component={Link} to="/app/chatbot/create">
                  <ListItemIcon classes={{root: classes.listItemText}}>
                    <ChatOutlined />
                  </ListItemIcon>
                  <ListItemText classes={{primary: classes.listItemText}} primary="Create Chatbot" />
                </ListItem>
              </ConditionalTooltip>
              <ConditionalTooltip placement="right" title='Chatbot list' condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem style={{borderLeft: isTabSelected("/app/chatbot/list") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} selected={isTabSelected("/app/chatbot/list")} className={classes.sidebarTab} button component={Link} to="/app/chatbot/list">
                  <ListItemIcon classes={{root: classes.listItemText}}>
                    <ListOutlined />
                  </ListItemIcon>
                  <ListItemText classes={{primary: classes.listItemText}} primary="Chatbot List" />
                </ListItem>
              </ConditionalTooltip>
              <ConditionalTooltip placement="right" title='Web bot' condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem style={{borderLeft: isTabSelected("/app/chatbot/web") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} selected={isTabSelected("/app/chatbot/web")} className={classes.sidebarTab} button component={Link} to="/app/chatbot/web">
                  <ListItemIcon classes={{root: classes.listItemText}}>
                    <FindInPageOutlinedIcon />
                  </ListItemIcon>
                  <ListItemText classes={{primary: classes.listItemText}} primary="Web bot" />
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
            {
              !user?.isAnonymous &&
              <ConditionalTooltip placement="right" title='Invite a Friend' condition={sidebarManuallySet && !sidebarOpen}>
                <ListItem style={{borderLeft: isTabSelected("/app/invite") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/invite")} button component={Link} to="/app/invite">
                  <ListItemIcon classes={{root: classes.listItemText}}>
                    <InsertInvitationOutlined />
                  </ListItemIcon>
                  <ListItemText classes={{primary: classes.listItemText}} primary="Invite a Friend" />
                </ListItem>
              </ConditionalTooltip>
            }
            {/* <ConditionalTooltip placement="right" title='Settings' condition={sidebarManuallySet && !sidebarOpen}>
              <ListItem style={{borderLeft: isTabSelected("/app/settings") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/settings")} button component={Link} to="/app/settings">
                <ListItemIcon classes={{root: classes.listItemText}}>
                  <SettingsOutlined />
                </ListItemIcon>
                <ListItemText classes={{primary: classes.listItemText}} primary="Settings" />
              </ListItem>
            </ConditionalTooltip> */}
          </List>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
