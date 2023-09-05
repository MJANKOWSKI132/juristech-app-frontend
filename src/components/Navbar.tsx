import React, { useState, useEffect, useCallback } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Backdrop, CircularProgress, Tooltip, Box, Button, Avatar, Popper, Paper, List, ListItem, ListItemText } from '@material-ui/core';
import WbSunnyOutlinedIcon from '@material-ui/icons/WbSunnyOutlined';
import Brightness2OutlinedIcon from '@material-ui/icons/Brightness2Outlined';
import { makeStyles, alpha } from '@material-ui/core/styles';
import { useAuth } from '../AuthProvider';
import InputBase from '@material-ui/core/InputBase';
import Badge from '@material-ui/core/Badge';
import MenuItem from '@material-ui/core/MenuItem';
import Menu from '@material-ui/core/Menu';
import SearchIcon from '@material-ui/icons/Search';
import MailIcon from '@material-ui/icons/Mail';
import NotificationsOutlinedIcon from '@material-ui/icons/NotificationsOutlined';
import MoreIcon from '@material-ui/icons/MoreVert';
import { MessagePayload, deleteToken, getToken, onMessage } from 'firebase/messaging';
import { auth, firestore, messaging } from '../firebase';
import { addDoc, doc, getDocs, limit, query, updateDoc, where, collection, orderBy, getDoc, setDoc } from 'firebase/firestore';
import { Unsubscribe, User } from 'firebase/auth';
import PopoutNotifications from './PopoutNotifications';
import { IInAppNotification } from '../models/in-app-notification';
import showSnackbar from '../utils/show-snackbar';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { useDispatch } from 'react-redux';
import { Actions } from '../types';
import { changeTheme } from '../actions/change-theme.action';
import { getTheme } from '../actions/get-theme.action';
import { useHistory } from 'react-router-dom';
import * as FingerprintJS from '@fingerprintjs/fingerprintjs';     
import EmailOutlinedIcon from '@material-ui/icons/EmailOutlined';
import DeviceUnknownOutlinedIcon from '@material-ui/icons/DeviceUnknownOutlined';
import Divider from '@material-ui/core/Divider';
import { deepPurple } from '@material-ui/core/colors';
import getAppID from '../utils/get-app-id';
import clsx from 'clsx';
import algoliasearch from 'algoliasearch/lite';
import { Hits, InstantSearch, connectHits } from 'react-instantsearch-dom';

const searchClient = algoliasearch('21K5SRBOFD', 'e362c38d3c96f7435191419bb39501c9');

type NavbarProps = {
  darkMode: boolean;
  toggleDarkMode: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

type StyledProps = {
  sidebarOpen: boolean;
  darkMode: boolean;
  searchBarFocused: boolean;
}

const typeMap = {
  'CASE_STUDY_ANALYSIS': 'Case study analysis'
} as { [key: string]: string };

const useStyles = makeStyles((theme) => ({
    listItemText: {
        color: (props: StyledProps) => (props.darkMode ? 'white' : 'black')
    },
    grow: {
      flexGrow: 1,
    },
    title: {
      display: 'none',
      [theme.breakpoints.up('sm')]: {
        display: 'block',
      },
    },
    search: {
      position: 'relative',
      borderRadius: theme.shape.borderRadius,
      backgroundColor: (props: StyledProps) => props.darkMode ? alpha(theme.palette.common.white, 0.15) : alpha(theme.palette.common.black, 0.15),
      '&:hover': {
        backgroundColor: (props: StyledProps) => props.darkMode ? alpha(theme.palette.common.white, 0.25) : alpha(theme.palette.common.black, 0.25),
        transition: '0.3s'
      },
      marginRight: theme.spacing(2),
      marginLeft: ({ sidebarOpen }: StyledProps) => sidebarOpen ? '230px' : '50px',
      width: '100%',
      [theme.breakpoints.up('sm')]: {
        marginLeft: theme.spacing(3),
        width: 'auto',
      },
    },
    backdrop: {
      zIndex: theme.zIndex.drawer + 1,
      color: '#fff',
    },
    searchIcon: {
      padding: theme.spacing(0, 2),
      height: '100%',
      position: 'absolute',
      pointerEvents: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: (props: StyledProps) => (props.darkMode ? 'white !important' : 'black !important')
    },
    inputRoot: {
      color: (props: StyledProps) => (props.darkMode ? 'white' : 'black')
    },
    sectionDesktop: {
      display: 'none',
      [theme.breakpoints.up('md')]: {
        display: 'flex',
      },
    },
    sectionMobile: {
      display: 'flex',
      [theme.breakpoints.up('md')]: {
        display: 'none',
      },
    },
    purple: {
      color: theme.palette.getContrastText(deepPurple[500]),
      backgroundColor: deepPurple[500],
    },
    inputInput: {
      padding: theme.spacing(1, 1, 1, 0),
      paddingLeft: `calc(1em + ${theme.spacing(4)}px)`,
      width: '100%',  // default width
      transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
      }),
      [theme.breakpoints.up('md')]: {
          width: '20ch',  // default width for md and up
      },
    },
    inputInputFocused: {
        width: '50ch',  // width when focused
        [theme.breakpoints.up('md')]: {
            width: '50ch',  // width when focused for md and up
        },
    },
}));

const Navbar: React.FC<NavbarProps> = ({ darkMode, toggleDarkMode, sidebarOpen, setSidebarOpen }) => {
  const [searchBarFocused, setSearchBarFocused] = useState(false);
  const classes = useStyles({ darkMode, sidebarOpen, searchBarFocused });
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const [searchAnchorEl, setSearchAnchorEl] = useState<null | HTMLElement>(null);

  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = React.useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState(false);
  // const [snackbarOpen, setSnackbarOpen] = useState(false);
  // const [snackbarMessage, setSnackbarMessage] = useState('');
  // const [snackbarSeverity, setSnackbarSeverity] = useState<Color>('success');
  const [notifications, setNotifications] = useState<IInAppNotification[]>([]);
  const [numLoadingDots, setNumLoadingDots] = useState(3);
  const [searchText, setSearchText] = useState("");

  const { caseIdentifier: caseInProgressIdentifier } = useSelector((state: RootState) => state.caseStudyAnalysis);
  const dispatch = useDispatch();

  const inputRef = React.useRef(null);
  const history = useHistory();
  
  const isMenuOpen = Boolean(anchorEl);
  const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);

  const { user } = useAuth();

  const search = async (query: string) => {
    console.log('query: ', query);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMoreAnchorEl(null);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    handleMobileMenuClose();
  };

  const handleMobileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMobileMoreAnchorEl(event.currentTarget);
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await signOutUser();
      window.location.replace('/login');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      handleMenuClose();
    }
  };

  const { signOutUser } = useAuth();

  const [notificationsMenuOpen, setNotificationsMenuOpen] = useState(false);

  const handleNotificationsMenuOpen = () => {
    setNotificationsMenuOpen(!notificationsMenuOpen);
    setMobileMoreAnchorEl(null);
  };

  const deleteFirebaseMessagingDB = () => {
    return new Promise((resolve, reject) => {
      const dbDeleteRequest = window.indexedDB.deleteDatabase("firebase-messaging-database");
  
      dbDeleteRequest.onerror = (event) => {
        reject(new Error("Error deleting firebase-messaging-database"));
      };
  
      dbDeleteRequest.onsuccess = (event) => {
        resolve(true);
      };
    });
  };

  const updateFcmToken = async (user: User) => {
    if (!user)
      return;
    try {
      await deleteFirebaseMessagingDB();
    } catch (error) {
      console.error("Error deleting firebase-messaging-database:", error);
      return;
    }
    const appId = await getAppID(user);
    const existingUserDocRef = doc(firestore, 'USERS', appId);
    const existingUserDoc = await getDoc(existingUserDocRef);
    if (!existingUserDoc.exists()) {
      const deviceFcmToken = await getToken(messaging, {
        vapidKey: process.env!.REACT_APP_FCM_PUBLIC_KEY
      })
      const now = new Date();

      const newUser = {
        deviceFcmToken,
        timeCreated: now,
        timeLastModified: now,
        isAnonymous: user.isAnonymous
      } as any;
      if (!user.isAnonymous && !!user.email)
        newUser.email = user.email;
      const newUserDocRef = doc(firestore, 'USERS', appId);
      await setDoc(newUserDocRef, newUser);
    } else {
      const deviceFcmToken = await getToken(messaging, {
        vapidKey: process.env!.REACT_APP_FCM_PUBLIC_KEY
      })
      const newUser = {
        deviceFcmToken,
        timeLastModified: new Date(),
        isAnonymous: user.isAnonymous
      } as any;
      if (!user.isAnonymous && !!user.email)
        newUser.email = user.email;
      await updateDoc(existingUserDocRef, newUser)
    }
  }

  const retrieveNotifications = async (user: User | null) => {
    if (!user)
      return;
    try {
      const appId = await getAppID(user);

      const q = query(
        collection(firestore, 'USERS', appId, 'IN_APP_NOTIFICATIONS'),
        where('read', '==', false),
        orderBy('timeDispatched', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const notificationsRetrieved = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data
        } as IInAppNotification;
      }); 
      setNotifications(notificationsRetrieved);
    } catch (error: any) {
      console.error(error);
      const errorMessage = 'message' in error ? (error.message as string) : "An error occurred whilst retrieving notifications";
      showSnackbar(errorMessage, 'error', false);
    }
  }

  const setNotificationToRead = async (notificationId: string) => {
    if (!user)
      return;
    try {
      const appId = await getAppID(user);
      const docRef = doc(firestore, 'USERS', appId, 'IN_APP_NOTIFICATIONS', notificationId);
      await updateDoc(docRef, {
        read: true
      })
      setNotifications(notifications.filter(notification => notification.id !== notificationId));
      showSnackbar("Notification marked as read!", 'success', false);
    } catch (error: any) {
      console.error(error);
      const errorMessage = 'message' in error ? (error.message as string) : "An error occurred whilst setting the notification selected to read";
      showSnackbar(errorMessage, 'error', false);
    }
  }

  const listenForMessage = (payload: MessagePayload) => {
    if (!payload?.data)
      return;
    const newNotification = {
      id: payload.data.id,
      archived: payload.data.archived === 'true',
      read: payload.data.read ===  'true',
      caseIdentifier: payload.data.caseIdentifier,
      status: payload.data.status,
      timeDispatched: new Date(payload.data.timeDispatched),
      userId: payload.data.userId,
      content: payload.data.content,
    } as IInAppNotification;
    if ('link' in payload.data) {
      newNotification.link = payload.data.link;
    }
    setNotifications(prevState => [newNotification, ...prevState]);
    dispatch({
      type: 'FINISH_CASE_STUDY_ANALYSIS'
    } as Actions)
    showSnackbar(payload.data.content, 'info', false, 10000);
  }

  const anyCaseStudyAnalysisInProgress = async (user: User | null) => {
    if (!user)
      return;
    const appId = await getAppID(user);
  
    const q = query(
      collection(firestore, 'USERS', appId, 'CASE_STUDY_ANALYSIS_RESULTS'), 
      where('status', 'in', ['PENDING', 'IN_PROGRESS']),
      limit(1)
    );

    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty)
      return;
    return querySnapshot.docs[0].data().caseIdentifier || 'case';
  }

  useEffect(() => {
    const interval = setInterval(() => {
      if (caseInProgressIdentifier) {
        setNumLoadingDots(prev => {
          return prev === 3 ? 0 : prev + 1;
        })
      }
    }, 1000);

    return () => {
      clearInterval(interval);
    }
  }, []);

  useEffect(() => {
    if (!user)
      return;
    let notificationSubscription: Unsubscribe | null = null;
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        updateFcmToken(user)
          .then(() => {
            notificationSubscription = onMessage(messaging, listenForMessage)
          })
          .catch(err => console.error(err));
      } else if (Notification.permission === 'denied') {
        showSnackbar("Notifications will not be shown for this site as you have blocked them", 'error', false);
      } else {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            updateFcmToken(user)
              .then(() => {
                notificationSubscription = onMessage(messaging, listenForMessage)
              })
              .catch(err => console.error(err));
          } else {
            showSnackbar("Notifications will not be shown for this site as you have blocked them", 'error', false);
          }
        })
      }
    }

    (async () => {
      const appId = await getAppID(user);
      // dispatch<any>(getTheme(appId!));
    })();

    retrieveNotifications(user);

    anyCaseStudyAnalysisInProgress(user).then(res => {
      if (!res)
        return;
      dispatch({
        type: 'START_CASE_STUDY_ANALYSIS',
        caseIdentifier: res
      } as Actions)
    })

    const checkCaseStudyInterval = setInterval(() => {
      anyCaseStudyAnalysisInProgress(user).then(res => {
        if (!res) {
          dispatch({
            type: 'FINISH_CASE_STUDY_ANALYSIS'
          } as Actions)
          return;
        }
        dispatch({
          type: 'START_CASE_STUDY_ANALYSIS',
          caseIdentifier: res
        } as Actions)
      })
    }, 20000)
    return () => {
      if (notificationSubscription)
        notificationSubscription();
      clearInterval(checkCaseStudyInterval);
    }
  }, [user])

  const handlePricingClick = () => {
    history.push('/app/pricing');
    handleMenuClose()
  }
  
  const menuId = 'primary-search-account-menu';
  const renderMenu = (
    <Menu
      anchorEl={anchorEl}
      id={menuId}
      keepMounted
      getContentAnchorEl={null}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      transformOrigin={{ vertical: "top", horizontal: "center" }}
      open={isMenuOpen}
      onClose={handleMenuClose}
    >
      {user && <MenuItem disabled>{user.email}</MenuItem>}
      <Divider />
      <MenuItem onClick={handlePricingClick}>Subscription</MenuItem>
      <MenuItem onClick={handleLogout}>Logout</MenuItem>
    </Menu>
  );

  const mobileMenuId = 'primary-search-account-menu-mobile';
  const renderMobileMenu = (
    <Menu
      anchorEl={mobileMoreAnchorEl}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      id={mobileMenuId}
      keepMounted
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      open={isMobileMenuOpen}
      onClose={handleMobileMenuClose}
    >
      <MenuItem onClick={handleNotificationsMenuOpen}>
        <IconButton aria-label="show 11 new notifications">
          <Badge badgeContent={notifications.length} style={{color: darkMode ? 'white' : 'black'}}>
            <NotificationsOutlinedIcon />
          </Badge>
        </IconButton>
        <p>Notifications</p>
      </MenuItem>
      <PopoutNotifications 
          notificationsMenuOpen={notificationsMenuOpen} 
          setNotificationsMenuOpen={setNotificationsMenuOpen}
          notifications={notifications}
          setNotificationToRead={setNotificationToRead}
      />
      {
        user && !user.isAnonymous &&
        <MenuItem onClick={handleProfileMenuOpen}>
          <IconButton
            aria-label="account of current user"
            aria-controls="primary-search-account-menu"
            aria-haspopup="true"
          >
            <Avatar className={classes.purple}>{user.email!.substring(0, 1).toUpperCase()}</Avatar>
          </IconButton>
          <p>Profile</p>
        </MenuItem>
      }
    </Menu>
  );

  return (
    <>
      <AppBar position="static" style={{
        backgroundColor: darkMode ? '#161A1D' : '#F7F8F9'
      }}>
        <Toolbar>
          <Typography className={classes.title} variant="h6" noWrap>

          </Typography>

          <InstantSearch searchClient={searchClient} indexName="dev_juristech">
            <div className={classes.search}>
              <div className={classes.searchIcon}>
                  <SearchIcon />
              </div>
              <InputBase
                  ref={inputRef}  // Add this ref to the input
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  onFocus={() => {
                    setSearchBarFocused(true);
                    setSearchAnchorEl(inputRef.current);
                  }}
                  // onBlur={() => setSearchBarFocused(false)}
                  placeholder="Search…"
                  classes={{
                      root: classes.inputRoot,
                      input: clsx(classes.inputInput, {
                          [classes.inputInputFocused]: searchBarFocused,
                      }),
                  }}
                  inputProps={{ 'aria-label': 'search' }}
              />
            </div>
            {searchBarFocused && searchText && searchText.trim() !== "" && (
              <Popper open={Boolean(searchAnchorEl)} anchorEl={searchAnchorEl} placement="bottom-start">
                <Paper elevation={3} style={{ width: '65ch' }}>
                  <Hits hitComponent={hitItem => {
                    const content = hitItem.hit.content as string;
                    const index = content.indexOf(searchText);
                    let startIndex = index - 50;
                    if (startIndex < 0)
                      startIndex = 0;
                    let endIndex = index + 50;
                    if (endIndex >= content.length)
                      endIndex = content.length - 1;
                    if (index === -1) {
                      return <div></div>
                    }
                    return (
                      <div>
                        <ListItem onClick={e => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSearchBarFocused(false);
                          history.push(hitItem.hit.link)
                        }} style={{ zIndex: 1000 }} button>
                          <ListItemText primary={
                            <Box>
                              <Box marginBottom='10px'>
                                {typeMap[hitItem.hit.type]}
                              </Box>
                              <Divider />
                              <Box marginTop='10px' marginBottom='10px'>
                                {hitItem.hit.name}
                              </Box>
                              <Divider style={{ marginBottom: '10px' }} />
                            </Box>
                          } secondary={
                            <>
                              <span>{content.substring(0, index)}</span>
                              <span style={{ fontWeight: 'bold', fontSize: '18px' }}>{content.substring(index, index + searchText.length)}</span>
                              <span>{content.substring(index + searchText.length, endIndex)}</span>
                            </>
                          } />
                        </ListItem>
                      </div>
                    )
                  }} />
                </Paper>
              </Popper>
            )}
          </InstantSearch>
          <div className={classes.grow} />
          {
            caseInProgressIdentifier &&
            <Box display="flex" alignItems="center" justifyContent="center">
              <Typography style={{ marginRight: '20px', color: darkMode ? 'white' : 'black' }}>
                Analysis of {caseInProgressIdentifier.trim() === "" ? "case" : caseInProgressIdentifier} in progress{`${".".repeat(numLoadingDots)}`}
              </Typography>
              <CircularProgress style={{ marginRight: '20px' }} />
            </Box>
          }
          <Tooltip title={darkMode ? "Light mode" : "Dark mode"}>
            <IconButton classes={{root: classes.listItemText}} onClick={toggleDarkMode}>
              {darkMode ? <WbSunnyOutlinedIcon /> : <Brightness2OutlinedIcon />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Notifications">
            <IconButton style={{color: darkMode ? 'white' : 'black'}} onClick={handleNotificationsMenuOpen}>
              <Badge badgeContent={notifications.length}>
                <NotificationsOutlinedIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          <PopoutNotifications 
            notificationsMenuOpen={notificationsMenuOpen} 
            setNotificationsMenuOpen={setNotificationsMenuOpen}
            notifications={notifications}
            setNotificationToRead={setNotificationToRead}
          />
          <div className={classes.sectionDesktop}>
              {
                user && !user.isAnonymous &&
                <Tooltip title="Profile">
                  <IconButton
                    edge="end"
                    aria-label="account of current user"
                    aria-controls={menuId}
                    aria-haspopup="true"
                    onClick={handleProfileMenuOpen}
                    style={{color: darkMode ? 'white' : 'black'}}
                  >
                    <Avatar className={classes.purple}>{user.email!.substring(0, 1).toUpperCase()}</Avatar>
                  </IconButton>
                </Tooltip>
              }
              {
                user && user.isAnonymous &&
                <Tooltip title="You are in anonymous mode">
                  <IconButton
                    edge="end"
                    aria-label="Anonymous mode"
                    aria-controls={menuId}
                    aria-haspopup="true"
                    style={{color: darkMode ? 'white' : 'black', cursor: 'default'}}
                    disableRipple
                    onClick={e => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <DeviceUnknownOutlinedIcon />
                  </IconButton>
                </Tooltip>
              }
              {
                user && user.isAnonymous &&
                <Button
                  variant="outlined"
                  color="default"
                  fullWidth
                  style={{
                    marginLeft: '20px'
                  }}
                  startIcon={<EmailOutlinedIcon />}
                  onClick={() => window.location.replace('/login?alignment=register')}
                >
                  Register
                </Button>
              }
            </div>
            <div className={classes.sectionMobile}>
              <IconButton
                aria-label="show more"
                aria-controls={mobileMenuId}
                aria-haspopup="true"
                onClick={handleMobileMenuOpen}
              >
                <MoreIcon />
              </IconButton>
          </div>
        </Toolbar>
      </AppBar>
      {renderMobileMenu}
      {renderMenu}
      <Backdrop className={classes.backdrop} open={loading}>
          <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
};

export default Navbar;