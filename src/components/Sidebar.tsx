import React from 'react';
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, ListSubheader } from '@material-ui/core';
import { History, InsertInvitationOutlined, SettingsOutlined, Tune  } from '@material-ui/icons';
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

  const handleDrawerOpen = () => {
    setSidebarOpen(true);
  };

  const handleDrawerClose = () => {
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
      onMouseEnter={() => {
        handleDrawerOpen()
      }}
      onMouseLeave={() => {
        handleDrawerClose()
      }}
    >
      <Box display='flex' height='100%' flexDirection='column'>
        <Box flexGrow={1}>
          <div className={classes.toolbar}>
            {
              sidebarOpen ?
              <IconButton onClick={handleDrawerClose}>
                <ChevronLeftIcon />
              </IconButton> :
              <IconButton onClick={handleDrawerOpen}>
                <ChevronRightIcon />
              </IconButton>
            }
          </div>
          <Divider />
          <List>
            {
              sidebarOpen &&
              <>
                <ListSubheader className={classes.listSubheader}>Analysis</ListSubheader>
                <Divider />
              </>
            }
            <ListItem style={{borderLeft: isTabSelected("/app/upload") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} button selected={isTabSelected("/app/upload")} className={classes.sidebarTab} component={Link} to="/app/upload">
              <ListItemIcon classes={{root: classes.listItemText}}>
                <ImageSearchOutlinedIcon />
              </ListItemIcon>
              <ListItemText classes={{primary: classes.listItemText}} primary="PDF Analysis" />
            </ListItem>
            <ListItem style={{borderLeft: isTabSelected("/app/prompts") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} selected={isTabSelected("/app/prompts")} className={classes.sidebarTab} button component={Link} to="/app/prompts">
              <ListItemIcon classes={{root: classes.listItemText}}>
                <HelpOutlineOutlinedIcon />
              </ListItemIcon>
              <ListItemText classes={{primary: classes.listItemText}} primary="Custom Prompts" />
            </ListItem>
            <ListItem style={{borderLeft: isTabSelected("/app/history") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/history")} button component={Link} to="/app/history">
              <ListItemIcon classes={{root: classes.listItemText}}>
                <History />
              </ListItemIcon>
              <ListItemText classes={{primary: classes.listItemText}} primary="Analysis History" />
            </ListItem>
            {
              sidebarOpen &&
              <>
                <ListSubheader className={classes.listSubheader}>Chat</ListSubheader>
              </>
            }
            <Divider />
            <ListItem style={{borderLeft: isTabSelected("/app/chat") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/chat")} button component={Link} to="/app/chat">
              <ListItemIcon classes={{root: classes.listItemText}}>
                <QuestionAnswerOutlinedIcon />
              </ListItemIcon>
              <ListItemText classes={{primary: classes.listItemText}} primary="Chat with PDF" />
            </ListItem>
          </List>
        </Box>
        <Box>
          <List disablePadding>
            <Divider />
            <ListItem style={{borderLeft: isTabSelected("/app/invite") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/invite")} button component={Link} to="/app/invite">
              <ListItemIcon classes={{root: classes.listItemText}}>
                <InsertInvitationOutlined />
              </ListItemIcon>
              <ListItemText classes={{primary: classes.listItemText}} primary="Invite a Friend" />
            </ListItem>
            <ListItem style={{borderLeft: isTabSelected("/app/settings") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/settings")} button component={Link} to="/app/settings">
              <ListItemIcon classes={{root: classes.listItemText}}>
                <SettingsOutlined />
              </ListItemIcon>
              <ListItemText classes={{primary: classes.listItemText}} primary="Settings" />
            </ListItem>
          </List>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
