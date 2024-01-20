import { Avatar, Backdrop, Badge, Box, Button, CircularProgress, Grid, IconButton, LinearProgress, List, ListItem, ListItemIcon, ListItemText, TextField, Theme, Tooltip, Typography, createStyles, darken, fade, lighten, makeStyles } from '@material-ui/core';
import React, { useState, useEffect, useRef } from 'react'
import Upload from './Upload';
import { AddOutlined, CachedOutlined, DeleteOutlineOutlined, EditOutlined, InfoOutlined, QuestionAnswerOutlined, RedoOutlined, RotateLeftOutlined, ScreenShareOutlined, SendOutlined } from '@material-ui/icons';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import MenuCloseOutlinedIcon from '@material-ui/icons/MenuOpenOutlined';
import MenuOpenOutlinedIcon from '@material-ui/icons/MenuOutlined';
import { IChat } from '../models/chat';
import CustomDialog from './CustomDialog';
import showSnackbar from '../utils/show-snackbar';
import FormDialog from './FormDialog';
import PDFChatPDFViewer from './PDFChatPDFViewer';
import { firestore, storage } from '../firebase';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { Timestamp, addDoc, collection, doc, getDoc, getDocs, limit, orderBy, query, updateDoc, where } from 'firebase/firestore';     
import { useAuth } from '../AuthProvider';
import ThreeDots from './ThreeDots';
import extractFirstPageFromPDF from '../utils/extractFirstPageFromPDF';
import getAppID from '../utils/get-app-id';
import { IChatMessage } from '../models/chat-message';
import formatDate from '../utils/format-date';
import { useHistory, useLocation } from 'react-router-dom';
import InfoText from './InfoText';
import { getIdToken, getIdTokenResult } from 'firebase/auth';
import { IUserLimit } from '../models/user-limit';
import { useDispatch } from 'react-redux';
import { retrieveCompletedProcesses } from '../actions/retrieve-completed-processes.action';
import { Actions } from '../types';
import authorisedRequest from '../utils/authorisedRequest';
import InputLabel from '@material-ui/core/InputLabel';
import MenuItem from '@material-ui/core/MenuItem';
import FormControl from '@material-ui/core/FormControl';
import Select from '@material-ui/core/Select';
import { retrieveChatbots } from '../actions/retrieve-chatbots.action';
import { IChatbot } from '../models/chatbot';
import authorisedFetchRequest from '../utils/authorisedFetchRequest';
import '../index.css';
import replaceLast from '../utils/replaceLast';
import extractSSEData from '../utils/extractSSEData';
import parseMultipleJSON from '../utils/parseMultipleJSON';
import { retrieveUserChatbots } from '../actions/retrieve-user-chatbots.action';
import ArrowDownwardOutlinedIcon from '@material-ui/icons/ArrowDownwardOutlined';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    chatbotSelector: {
        marginTop: '2vh'
    },
    listItemHover: {
      '&:hover': {
        backgroundColor: theme.palette.type === 'dark' ?  `${darken(theme.palette.background.default, 0.5)}` : `${theme.palette.action.selected}`,
        transition: '0.4s'
      },
      borderRadius: '10px',
      marginBottom: '5px',
      marginRight: '5px',
      marginLeft: '5px',
      backgroundColor: theme.palette.type === 'dark'
        ? `${darken(theme.palette.background.default, 0.2)}`
        : lighten(theme.palette.action.selected, 0.5),
      height: '60px'
    },
    sendIcon: {
        '&:hover': {
            opacity: 0.6,
            transition: '0.3s'
        }
    },
    sendIconDisabled: {
        opacity: 0.3,
        cursor: 'not-allowed',
    },
    backdrop: {
        zIndex: theme.zIndex.drawer + 1,
        color: '#fff',
    },
    pageBadge: {
        cursor: 'pointer',
        opacity: 1,
        '&:hover': {
            opacity: 0.7,
            transition: '0.3s'
        },
        marginLeft: '15px',
        marginRight: '15px'
    },
    scrollToBottomButton: {
        position: 'fixed',
        right: 15, 
        bottom: 70,
        backgroundColor: theme.palette.type === 'dark' ?  `${darken(theme.palette.background.default, 0.5)}` : `${theme.palette.action.selected}`,
        opacity: 0.7,
        '&:hover': {
            opacity: 1
        }
    }
  }),
);

const PDFChat: React.FC = () => {
    const [currentSelectedChatIndex, setCurrentSelectedChatIndex] = useState(-1);
    const [goToPage, setGoToPage] = useState(-1);
    const classes = useStyles();
    const [chatHistory, setChatHistory] = useState<IChat[]>([]);
    const [userTypedMessage, setUserTypedMessage] = useState('');
    const [chatHistoryMenuOpen, setChatHistoryMenuOpen] = useState(true);
    const [currentPDFFile, setCurrentPDFFile] = useState<File | null>(null);

    const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
    const [confirmationModalContent, setConfirmationModalContent] = useState('');
    const [confirmationModalTitle, setConfirmationModalTitle] = useState('');
    const [confirmationModalProceedText, setConfirmationModalProceedText] = useState('');
    const [onConfirmationModalCancel, setOnConfirmationModalCancel] = useState<(() => void) | null>(null);
    const [onConfirmationModalProceed, setOnConfirmationModalProceed] = useState<(() => Promise<void>) | null>(null);

    const [formDialogOpen, setFormDialogOpen] = useState(false);
    const [formDialogTitle, setFormDialogTitle] = useState('');
    const [formDialogContent, setFormDialogContent] = useState('');
    const [formDialogOnProceed, setFormDialogOnProceed] = useState<(val: string) => Promise<void>>(async (val: string) => {});
    const [formDialogOnCancel, setFormDialogOnCancel] = useState<() => void>(() => {});
    const [formDialogHasError, setFormDialogHasError] = useState(false);
    const [formDialogHelperText, setFormDialogHelperText] = useState('');
    const [formDialogProceedText, setFormDialogProceedText] = useState('');
    const [formDialogCancelText, setFormDialogCancelText] = useState('');
    const [formDialogPlaceholder, setFormDialogPlaceholder] = useState('');
    const [formDialogInitialValue, setFormDialogInitialValue] = useState('');

    const [currentSelectedChat, setCurrentSelectedChat] = useState<IChat | null>(null);

    const [initialisingChat, setInitialisingChat] = useState(false);
    const [loading, setLoading] = useState(false);
    const [messagePending, setMessagePending] = useState(false);
    const [messageWriting, setMessageWriting] = useState(false);
    const [messageBeingWritten, setMessageBeingWritten] = useState<string | null>(null);

    const [loadingEntireSection, setLoadingEntireSection] = useState(true);

    const { user } = useAuth();

    const history = useHistory();
    const location = useLocation();

    const bottomChatRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const messageRefs = useRef<HTMLDivElement[]>([]);
    const [uploadScale, setUploadScale] = useState(false);
    const [messages, setMessages] = useState<IChatMessage[]>([]);
    const { darkMode } = useSelector((root: RootState) => root.theme);

    const { pdfChat, pdfChatMessage, plusExpiryDate } = useSelector((root: RootState) => root.completedProcesses);
    const dispatch = useDispatch();
    const { chatbots, loading: chatbotsLoading } = useSelector((state: RootState) => state.chatbot);
    const [selectedChatbot, setSelectedChatbot] = useState<IChatbot | null>(null);
    const [caseIdentifierBeingWritten, setCaseIdentifierBeingWritten] = useState<string | null>("");
    const [caseIdentifierWritingInProgress, setCaseIdentifierWritingInProgress] = useState(false);
    const [summaryBeingGenerated, setSummaryBeingGenerated] = useState(false);
    const [hoverIndex, setHoverIndex] = useState(-1);
    const [showScrollToBottom, setShowScrollToBottom] = useState(false);

    const initiateEditChatTitle = async (chat: IChat) => {
        setFormDialogTitle('Edit');
        setFormDialogContent('Edit chat title below');
        setFormDialogOnProceed((_: any) => {
            return async (val: string) => {
                if (!val || val.trim() === "") {
                    setFormDialogHasError(true);
                    setFormDialogHelperText('Chat title cannot be empty');
                    return;
                }
                try {
                    setLoading(true);
                    setFormDialogHasError(false);
                    setFormDialogHelperText('');
                    setFormDialogOpen(false);
                    const appId = await getAppID(user!);
                    const matchingDocRef = doc(firestore, 'USERS', appId, 'CHATS', chat.id);
                    await updateDoc(matchingDocRef, {
                        title: val
                    });
                    authorisedRequest({
                        method: 'POST',
                        url: 'https://case-study-app-7dbed.ts.r.appspot.com/changeStoreEntityName',
                        data: {
                            appId,
                            newName: val,
                            documentId: chat.id,
                            type: 'PDF_CHAT'
                        }
                    }).catch(err => console.error(err));
                    const matchingChat = chatHistory.find(c => c.id === chat.id);
                    if (matchingChat) {
                        matchingChat.title = val;
                    }
                } catch (error: any) {
                    console.error(error);
                    showSnackbar('An error occurred whilst editing the title of the selected chat. Please try again later', 'error', false, 3000);
                } finally {
                    setLoading(false);
                }
            }
        })
        setFormDialogOnCancel(_ => {
            return () => {
                setFormDialogHasError(false);
                setFormDialogHelperText('');
                setFormDialogOpen(false);
            }
        })
        setFormDialogHasError(false);
        setFormDialogHelperText('');
        setFormDialogProceedText('Proceed');
        setFormDialogCancelText('Cancel');
        setFormDialogPlaceholder('Chat title');
        setFormDialogInitialValue(chat.title);
        setFormDialogOpen(true);
    }

    const initiateDeleteChat = (chat: IChat) => {
        setConfirmationModalContent(`Are you sure you want to delete the chat with title: ${chat.title}. This operation cannot be reversed`);
        setConfirmationModalTitle('Confirmation required');
        setConfirmationModalProceedText('Proceed');
        setOnConfirmationModalCancel(_ => {
            return () => {
                setConfirmationModalOpen(false);
            }
        })
        setOnConfirmationModalProceed(_ => {
            return async () => {
                if (!user)
                    return;
                try {
                    setConfirmationModalOpen(false);
                    setLoading(true);
                    const appId = await getAppID(user!);

                    await authorisedRequest({
                        method: 'POST',
                        url: 'https://case-study-app-7dbed.ts.r.appspot.com/deleteChat',
                        data: {
                            chatId: chat.id,
                            appId
                        }
                    });

                    setMessages([]);
                    setChatHistory(prev => prev.filter(c => c.id !== chat.id))
                    setCurrentSelectedChatIndex(-1);
                    setCurrentSelectedChat(null);
                    setCurrentPDFFile(null);
                    setQueryParams({}, 'open', 'messageId')
                    showSnackbar('Successfully deleted chat!', 'success', false, 2000);
                    dispatch<any>(retrieveUserChatbots(user, false));
                } catch (error: any) {
                    console.error(error);
                    showSnackbar('An error occurred whilst deleting the selected chat. Please try again later', 'error', false, 3000);
                } finally {
                    setLoading(false);
                }
            };
        })
        setConfirmationModalOpen(true);
    };

    const initiateClearChat = () => {
        if (!currentSelectedChat)
            return;
        setConfirmationModalContent(`Are you sure you want to clear this chat? This operation cannot be reversed`);
        setConfirmationModalTitle('Confirmation required');
        setConfirmationModalProceedText('Proceed');
        setOnConfirmationModalCancel(_ => {
            return () => {
                setConfirmationModalOpen(false);
            }
        })
        setOnConfirmationModalProceed(_ => {
            return async () => {
                try {
                    setConfirmationModalOpen(false);
                    setLoading(true);
                    const appId = await getAppID(user!);

                    await authorisedRequest({
                        method: 'POST',
                        url: 'https://case-study-app-7dbed.ts.r.appspot.com/clearChat',
                        data: {
                            chatId: currentSelectedChat.id,
                            appId
                        }
                    });

                    setCurrentSelectedChat(prev => {
                        if (!prev)
                            return prev;
                        return {
                            ...prev,
                            messages: [] as IChatMessage[]
                        }
                    })
                    setMessages([]);
                    showSnackbar('Successfully cleared chat!', 'success', false, 2000);
                } catch (error: any) {
                    console.error(error);
                    showSnackbar('An error occurred whilst clearing the selected chat. Please try again later', 'error', false, 3000);
                } finally {
                    setLoading(false);
                }
            };
        })
        setConfirmationModalOpen(true);
    }

    const retrieveLastMessageForChat = async (chatId: string) => {
        if (!user)
            return;
        const appId = await getAppID(user);
        const chatRef = doc(firestore, 'USERS', appId, 'CHATS', chatId);
        const q = query(
            collection(chatRef, 'MESSAGES'),
            orderBy('timeSent', 'desc'),
            limit(1)
        )
        const messageDocRefs = await getDocs(q);
        if (messageDocRefs.empty) {
            throw new Error('Latency issue. Could not retrieve last message document')
        }
        const firstmessageDocRef = messageDocRefs.docs[0];
        const firstMessageDocData = firstmessageDocRef.data()!;
        const messageDoc = {
            id: firstmessageDocRef.id,
            ...firstMessageDocData,
            timeSentStr: formatDate(firstMessageDocData.timeSent),
            chatId
        } as IChatMessage;

        setMessages(prev => ([...prev, messageDoc]));
    }

    const regenerateLastResponse = async () => {
        if (!currentSelectedChat)
            return;
        setMessagePending(true);
        try {
            setMessages(prev => {
                const newMessages = [...prev];
                newMessages.pop();
                return newMessages;
            })
            const appId = await getAppID(user!);

            const headers = new Headers();
            headers.append('Content-Type', 'application/json');
            const body = {
                chatId: currentSelectedChat.id,
                appId
            } as any;
            const response = await authorisedFetchRequest(body, 'https://case-study-app-7dbed.ts.r.appspot.com/chat/message/regenerate/last', headers, 'POST');

            if (!response.ok || !response.body) {
                console.error('Failed to fetch:', response.statusText);
                return;
            }
        
            const reader = response.body.getReader();
        
            setMessagePending(false);
            setMessageWriting(true);
            setMessageBeingWritten("");
            scrollToBottomOfChat()

            while (true) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                try {
                    const unmodifiedTextValue = new TextDecoder().decode(value);
                    const textValue = extractSSEData(unmodifiedTextValue);
                    if (!textValue)
                        continue;
                    setMessageBeingWritten(prev => prev + textValue);
                    setTimeout(() => {
                        scrollToBottomOfChat()
                    }, 100);
                } catch (parsingError: any) {
                    console.error(parsingError);
                }
            }

            await retrieveLastMessageForChat(currentSelectedChat.id);
            if (pdfChatMessage !== null && pdfChatMessage > 0) {
                dispatch({
                    type: 'SET_COMPLETED_PROCESSES',
                    pdfChatMessage: pdfChatMessage - 1
                } as Actions)
            }
            setMessageWriting(false);
            setMessageBeingWritten(null);
        } catch (error: any) {
            console.error(error);
            showSnackbar('An error occurred whilst regenerating the last response for this chat. Please try again later', 'error', false, 3000);
        } finally {
            setMessagePending(false);
            setMessageWriting(false);
            setMessageBeingWritten(null);
        }
    }

    const handleDropFile = async (file: File) => {
        if (!user)
            return;
        if (pdfChat === 0) {
            showSnackbar("You've reached your PDF Chat Limit for the month", 'error', false, 3000);
            return;
        }

        setMessages([]);
        setCurrentSelectedChatIndex(-1);
        setCurrentSelectedChat(null);
        setCurrentPDFFile(null);
        setQueryParams({}, 'open', 'messageId')

        setInitialisingChat(true);
        try {
            setCurrentPDFFile(file);
            const appId = await getAppID(user);
            const now = new Date();
            const newChat = {
                timeCreated: now,
                timeLastModified: now
            } as any;
            if (!!selectedChatbot) {
                newChat.chatbotUsedId = selectedChatbot.id;
                newChat.chatbotType = selectedChatbot.type;
            }
            const newDocRef = await addDoc(collection(firestore, 'USERS', appId, 'CHATS'), newChat)
            const storageRef = ref(storage, `${newDocRef.id}.pdf`);
            const uploadTask = await uploadBytes(storageRef, file);
            const fileUrl = await getDownloadURL(storageRef);

            const toAppend = {
                id: newDocRef.id,
                title: '',
                fileUrl
            } as IChat;
            if (!!selectedChatbot) {
                toAppend.chatbotUsedId = selectedChatbot.id;
                toAppend.chatbotType = selectedChatbot.type;
                toAppend.chatbotName = selectedChatbot.name;
            }


            setChatHistory(prev => [toAppend, ...prev]);
            setCurrentSelectedChat(toAppend);
            setCurrentSelectedChatIndex(0);
            setInitialisingChat(false);

            setMessagePending(true);
            setSummaryBeingGenerated(true);
            setMessageWriting(true);
            setMessageBeingWritten("");
            setCaseIdentifierBeingWritten("");
            setCaseIdentifierWritingInProgress(true);

            const body = {
                fileUrl,
                chatId: newDocRef.id,
                appId
            } as any;
            const headers = new Headers();
            headers.append('Content-Type', 'application/json');
            const response = await authorisedFetchRequest(body, 'https://case-study-app-7dbed.ts.r.appspot.com/chat/first/response', headers, 'POST');

            if (!response.ok || !response.body) {
                console.error('Failed to fetch:', response.statusText);
                return;
            }

            const reader = response.body.getReader();

            setMessagePending(false);

            while (true) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                try {
                    const unmodifiedTextValue = new TextDecoder().decode(value);
                    const textValue = extractSSEData(unmodifiedTextValue);
                    if (!textValue)
                        continue;
                    const multipleJSONValues = parseMultipleJSON(textValue);
                    for (const jsonValue of multipleJSONValues) {
                        if ('caseIdentifierToken' in jsonValue) {
                            setCaseIdentifierBeingWritten(prev => prev + jsonValue['caseIdentifierToken'])
                        } else if ('summaryToken' in jsonValue) {
                            setMessageBeingWritten(prev => prev + jsonValue['summaryToken']);
                            setTimeout(() => {
                                scrollToBottomOfChat()
                            }, 100);
                        } else {
                            throw new Error('Unrecognised JSON document!')
                        }
                    }
                } catch (parsingError: any) {
                    console.error(parsingError);
                }
            }

            setSummaryBeingGenerated(false);
            setMessageWriting(false);
            setMessageBeingWritten(null);
            setCaseIdentifierBeingWritten(null);
            setCaseIdentifierWritingInProgress(false);

            const chatDocRef = await getDoc(newDocRef);
            const chatDocData = chatDocRef.data()!;
            const newChatDoc = {
                id: chatDocRef.id,
                title: chatDocData.title,
                fileUrl: chatDocData.fileUrl
            } as IChat;
            if (!!selectedChatbot) {
                newChatDoc.chatbotUsedId = selectedChatbot.id;
                newChatDoc.chatbotType = selectedChatbot.type;
                newChatDoc.chatbotName = selectedChatbot.name;
            }

            setChatHistory(prev => {
                prev.shift();
                return [newChatDoc, ...prev];
            })
            setCurrentSelectedChat(newChatDoc);
            await retrieveLastMessageForChat(chatDocRef.id);

            setQueryParams({
                'open': newDocRef.id
            }, 'messageId')
            if (pdfChat !== null && pdfChat > 0) {
                dispatch({
                  type: 'SET_COMPLETED_PROCESSES',
                  pdfChat: pdfChat - 1
                } as Actions)
            }
            dispatch<any>(retrieveUserChatbots(user, false));
        } catch (error: any) {
            console.error(error);
            showSnackbar('An error occurred whilst creating the new chat. Please try again later', 'error', false, 3000);
            setCurrentSelectedChatIndex(-1)
            setCurrentSelectedChat(null);
            setMessages([]);
            setCurrentPDFFile(null);
            setQueryParams({}, 'open', 'messageId')
            setChatHistory(prev => {
                const newChatHistory = [...prev];
                newChatHistory.shift();
                return newChatHistory;
            })
        } finally {
            setInitialisingChat(false);
            setMessagePending(false);
            setMessageWriting(false);
            setMessageBeingWritten(null);
            setCaseIdentifierBeingWritten(null);
            setCaseIdentifierWritingInProgress(false);
            setSummaryBeingGenerated(false);
        }
    }

    const startNewChat = () => {
        if (!currentPDFFile && currentSelectedChatIndex === -1 && !currentSelectedChat) {
            setUploadScale(true);
            setTimeout(() => {
                setUploadScale(false);
            }, 500)
            return;
        }
        setCurrentSelectedChatIndex(-1)
        setCurrentSelectedChat(null)
        setMessages([]);
        setCurrentPDFFile(null);
        setQueryParams({}, 'open', 'messageId')
    }

    const retrieveChatHistory = async () => {
        if (!user)
            return;
        setLoadingEntireSection(true);
        try {
            const appId = await getAppID(user);
            const q = query(
                collection(firestore, 'USERS', appId, 'CHATS'),
                orderBy('timeLastModified', 'desc')
            )
            const querySnapshot = await getDocs(q);
            const retrievedChatHistory = [] as IChat[];
            for (const chatDoc of querySnapshot.docs) {
                const docData = chatDoc.data();
                if (!docData.fileUrl || !docData.title)
                    continue;
                const chatDocData = {
                    id: chatDoc.id,
                    title: docData.title,
                    fileUrl: docData.fileUrl
                } as IChat;
                if (!!docData.chatbotUsedId && !!docData.chatbotType && !!chatbots) {
                    chatDocData.chatbotUsedId = docData.chatbotUsedId as string;
                    chatDocData.chatbotType = docData.chatbotType as string;
                    if (docData.chatbotType === "USER_CREATED") {
                        const matchingChatbot = chatbots.find(c => c.id === docData.chatbotUsedId);
                        if (matchingChatbot) {
                            chatDocData.chatbotName = matchingChatbot.name;
                        } else {
                            console.error(`No matching USER_CREATED chatbot with chatbot ID: ${docData.chatbotUsedId}`)
                        }
                    } else if (docData.chatbotType === "ADMIN_CREATED") {
                        const matchingChatbot = chatbots.find(c => c.id === docData.chatbotUsedId);
                        if (matchingChatbot) {
                            chatDocData.chatbotName = matchingChatbot.name;
                        } else {
                            console.error(`No matching ADMIN_CREATED chatbot with chatbot ID: ${docData.chatbotUsedId}`)
                        }
                    } else {
                        console.error(`chatbot type not recognised: ${docData.chatbotType}`)
                    }
                }
                retrievedChatHistory.push(chatDocData);
            }
            setChatHistory(retrievedChatHistory);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingEntireSection(false);
        }
    }

    useEffect(() => {
        if (!chatbots || !chatHistory || chatHistory.length === 0)
            return;
        const newChats = [] as IChat[];
        for (const chat of chatHistory) {
            if (!chat.chatbotType || !chat.chatbotUsedId) {
                newChats.push(chat);
                continue;
            }
            if (chat.chatbotType === "USER_CREATED") {
                const matchingChatbot = chatbots.find(c => c.id === chat.chatbotUsedId);
                if (matchingChatbot) {
                    chat.chatbotName = matchingChatbot.name;
                } else {
                    console.error(`No matching USER_CREATED chatbot with chatbot ID: ${chat.chatbotUsedId}`)
                }
            } else if (chat.chatbotType === "ADMIN_CREATED") {
                const matchingChatbot = chatbots.find(c => c.id === chat.chatbotUsedId);
                if (matchingChatbot) {
                    chat.chatbotName = matchingChatbot.name;
                } else {
                    console.error(`No matching ADMIN_CREATED chatbot with chatbot ID: ${chat.chatbotUsedId}`)
                }
            } else {
                console.error(`chatbot type not recognised: ${chat.chatbotType}`)
            }
            newChats.push(chat);
        }
        setChatHistory(newChats);
    }, [chatbots]);

    useEffect(() => {
        retrieveChatHistory()
            .then(() => {
                if (!chatbots && !!user) {
                    dispatch<any>(retrieveChatbots(user));
                    dispatch<any>(retrieveUserChatbots(user, false));
                }
            })
    }, [])

    useEffect(() => {
        if (chatHistory && chatHistory.length > 0) {
            initOpenChat();
        }
    }, [chatHistory, location])

    const scrollToBottomOfChat = () => {
        if (!chatContainerRef?.current)
            return;
        chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior: 'smooth'
        });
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

    const initOpenChat = async () => {
        const queryString = location.search;
        const params = new URLSearchParams(queryString);
        if (!params.has('open'))
            return;
        const matchingChatIndex = chatHistory.findIndex(c => c.id === params.get('open'));
        if (matchingChatIndex === -1)
            return;
        const matchingChat = chatHistory[matchingChatIndex];
        if (!params.has('messageId')) {
            if (currentSelectedChat && matchingChat.id === currentSelectedChat.id)
                return;
            setCurrentSelectedChatIndex(matchingChatIndex);
            await loadChat(matchingChat)
        } else {
            if (currentSelectedChat && matchingChat.id === currentSelectedChat.id) {
                const matchingMessageIndex = messages.findIndex(msg => msg.id === params.get('messageId'));
                if (matchingChatIndex === -1)
                    return;
                const messageRef = messageRefs.current[matchingMessageIndex]
                if (!messageRef)
                    return;
                const top = messageRef.offsetTop - 110;
                if (!chatContainerRef?.current)
                    return;
                chatContainerRef.current.scrollTo({
                    top,
                    behavior: 'smooth'
                });
                return;
            }
            setCurrentSelectedChatIndex(matchingChatIndex);
            await loadChat(matchingChat, false)
        }
    }

    const setMessagesForChat = async (chat: IChat) => {
        if (!user)
            return;
        const appId = await getAppID(user);
        const chatRef = doc(firestore, 'USERS', appId, 'CHATS', chat.id);
        const q = query(
            collection(chatRef, 'MESSAGES'),
            orderBy('timeSent', 'asc')
        )
        const messageDocRefs = await getDocs(q);
        const messageDocs = messageDocRefs.docs.map(messageDoc => {
            const messageDocData = messageDoc.data();
            return {
                id: messageDoc.id,
                ...messageDocData,
                timeSentStr: formatDate(messageDocData.timeSent),
                chatId: chat.id
            } as IChatMessage;
        });
        setMessages(messageDocs);
    };

    const loadChat = async (chat: IChat, removeQueryParams = true) => {
        if (!user || (currentSelectedChat && chat.id === currentSelectedChat.id))
            return;
        setCurrentSelectedChat(null);
        setMessages([]);
        setCurrentPDFFile(null);
        if (removeQueryParams)
            setQueryParams({}, 'open', 'messageId')
        setInitialisingChat(true);
        try {
            const response = await fetch(chat.fileUrl);
            const data = await response.blob();
            const file = new File([data], chat.id, {
                type: data.type,
            });

            setCurrentPDFFile(file);
            setCurrentSelectedChat(chat);
            await setMessagesForChat(chat);
            setQueryParams({ open: chat.id })
        } catch (error) {
            console.error(error);
        } finally {
            setInitialisingChat(false);
        }
    }

    const sendMessage = async (msg?: string) => {
        if (!currentSelectedChat)
            return;
        if (pdfChatMessage === 0) {
            showSnackbar('PDF Chat Message limit reached for the month', 'error', false, 3000);
            return;
        }
        let newMessageStr = userTypedMessage;
        setMessagePending(true);
        if (!!msg) {
            newMessageStr = msg;
        } else {
            setUserTypedMessage('');
        }
        if (!newMessageStr || newMessageStr.trim() === "") {
            showSnackbar('Message cannot be empty', 'error', false, 3000);
            return;
        }
        try {
            setMessages(prev => [...prev, {
                content: newMessageStr,
                timeSent: new Date(),
                role: "user",
                chatId: currentSelectedChat.id
            } as IChatMessage])
            const appId = await getAppID(user!);

            const body = {
                chatId: currentSelectedChat.id,
                message: newMessageStr,
                appId
            } as any;
            const headers = new Headers();
            headers.append('Content-Type', 'application/json');
            const response = await authorisedFetchRequest(body, 'https://case-study-app-7dbed.ts.r.appspot.com/chat/message/send', headers, 'POST');

            if (!response.ok || !response.body) {
                console.error('Failed to fetch:', response.statusText);
                return;
            }
        
            const reader = response.body.getReader();
        
            setMessagePending(false);
            setMessageWriting(true);
            setMessageBeingWritten("");
            scrollToBottomOfChat()

            while (true) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                try {
                    const unmodifiedTextValue = new TextDecoder().decode(value);
                    const textValue = extractSSEData(unmodifiedTextValue);
                    if (!textValue)
                        continue;
                    setMessageBeingWritten(prev => prev + textValue);
                    setTimeout(() => {
                        scrollToBottomOfChat()
                    }, 100);
                } catch (parsingError: any) {
                    console.error(parsingError);
                }
            }

            await retrieveLastMessageForChat(currentSelectedChat.id);
            if (pdfChatMessage !== null && pdfChatMessage > 0) {
                dispatch({
                    type: 'SET_COMPLETED_PROCESSES',
                    pdfChatMessage: pdfChatMessage - 1
                } as Actions)
            }
            setMessageWriting(false);
            setMessageBeingWritten(null);
        } catch (error: any) {
            console.error(error);
        } finally {
            setMessagePending(false);
            setMessageWriting(false);
            setMessageBeingWritten(null);
        }
    }

    useEffect(() => {
        scrollToBottomOfChat()
    }, [messages]);

    useEffect(() => {
        if (!chatContainerRef.current)
            return;
        const queryString = location.search;
        const params = new URLSearchParams(queryString);
        if (params.has('messageId')) {
            const matchingMessageIndex = messages.findIndex(msg => msg.id === params.get('messageId'));
            if (matchingMessageIndex === -1 || !messageRefs.current[matchingMessageIndex])
                return;
            const messageRef = messageRefs.current[matchingMessageIndex]
            const top = messageRef.offsetTop - 110;
            chatContainerRef.current.scrollTo({
                top,
                behavior: 'smooth'
            });
        } else {
            scrollToBottomOfChat();
        }

        const handleScroll = () => {
          const element = chatContainerRef.current;
          if (!element)
            return;
          const isScrolledToBottom = element.scrollHeight - Math.ceil(element.scrollTop) <= element.clientHeight + 1;
    
          setShowScrollToBottom(!isScrolledToBottom)
        };
    
        const element = chatContainerRef.current;
        element?.addEventListener('scroll', handleScroll);
    
        return () => element?.removeEventListener('scroll', handleScroll);
    }, [initialisingChat, currentPDFFile])

    if (loadingEntireSection || pdfChat === null || pdfChatMessage === null || chatbotsLoading) {
        return (
            <Box display='flex' width='100%' height='calc(100vh - 64px)' alignItems='center' justifyContent='center' flexDirection='column'>
                <Box display='flex' flexDirection='column' alignItems='center'>
                    <div style={{ display: 'inline-block', textAlign: 'center' }}>
                        <Typography variant="h4">
                            Initialising chat resources...
                        </Typography>
                        <LinearProgress style={{ width: '100%' }} />
                    </div>
                </Box>
            </Box>
        )
    }

    const messageBeingWrittenSplit = (messageBeingWritten && messageBeingWritten.split('\n')) || ([] as string[]);

    return (
        <>
            <Grid container>
                {
                    chatHistoryMenuOpen &&
                    <Grid item xs={3}>
                        <Box height='calc(100vh - 64px)' width='100%' borderRight={darkMode ? '5px solid #161A1D' : '5px solid #E4E5E5'}>
                            <Box width="100%" display="flex" flexDirection="row" justifyContent="center" alignItems="center" marginTop="10px">
                                <Button 
                                    onClick={startNewChat}
                                    startIcon={<AddOutlined />}
                                    variant="outlined"
                                    style={{ flex: 8, marginLeft: '5px' }} // This makes it occupy majority of the space
                                >
                                    New chat
                                </Button>
                                <Tooltip title="Close history">
                                    <Button 
                                        onClick={() => setChatHistoryMenuOpen(false)}
                                        variant="outlined"
                                        style={{ flex: 1, marginLeft: '5px', marginRight: '5px' }} // This takes up only a bit of space
                                    >
                                        <MenuCloseOutlinedIcon />
                                    </Button>
                                </Tooltip>
                            </Box>
                            <Box overflow='auto' height='calc(100vh - 64px)' marginRight='5px'>
                                <List style={{marginRight: '8px'}}>
                                    {
                                        chatHistory.map((chat, index) => {
                                        return (
                                            <ListItem 
                                                onClick={async () => {
                                                    setCurrentSelectedChatIndex(index);
                                                    await loadChat(chat);
                                                }} 
                                                button 
                                                selected={index === currentSelectedChatIndex}
                                                className={classes.listItemHover}
                                                key={chat.id}
                                                onMouseEnter={e => {
                                                    setHoverIndex(index)
                                                }}
                                                onMouseLeave={e => {
                                                    setHoverIndex(-1);
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <QuestionAnswerOutlined />
                                                </ListItemIcon>
                                                <ListItemText 
                                                    primary={(caseIdentifierWritingInProgress && index === currentSelectedChatIndex) ? <>{caseIdentifierBeingWritten || "Processing..."}<span style={{ backgroundColor: darkMode ? 'white' : 'black' }} className="cursor" /></> : chat.title} 
                                                    secondary={`Chatbot: ${chat.chatbotName || "Default"}`}
                                                    style={{
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap'
                                                    }}
                                                />
                                                {
                                                    (index === currentSelectedChatIndex || index === hoverIndex) &&
                                                    <>
                                                        <Tooltip title="Edit" onClick={e => {
                                                            e.stopPropagation();
                                                        }}>
                                                            <IconButton edge="end" aria-label="delete" onClick={e => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                initiateEditChatTitle(chat);
                                                            }}>
                                                                <EditOutlined />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Remove" onClick={e => {
                                                            e.stopPropagation();
                                                        }}>
                                                            <IconButton edge="end" aria-label="delete" onClick={async e => {
                                                                e.stopPropagation();
                                                                e.preventDefault();
                                                                initiateDeleteChat(chat)
                                                            }}>
                                                                <DeleteOutlineOutlined />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </>
                                                }
                                            </ListItem>
                                        )
                                        })
                                    }
                                </List>
                            </Box>
                        </Box>
                    </Grid>
                }
                <Grid item xs={chatHistoryMenuOpen ? 9 : 12}>
                    <>
                        {
                            !chatHistoryMenuOpen &&
                            <Tooltip title="Open history">
                                <Button 
                                    onClick={() => setChatHistoryMenuOpen(true)}
                                    variant="outlined"
                                    style={{
                                        position: 'absolute',
                                        top: !currentPDFFile ? '70px' : '67px',
                                        marginLeft: '3px',
                                        backgroundColor: currentPDFFile ? '#EEEEEE' : (darkMode ? '#1C2125' : '#FFFFFF'),
                                        color: !currentPDFFile ? '' : 'black',
                                        border: !currentPDFFile ? '' : '0px',
                                        zIndex: 999
                                    }}
                                >
                                    <MenuOpenOutlinedIcon />
                                </Button>
                            </Tooltip>
                        }   
                        {
                            initialisingChat &&
                            <Box display='flex' width='100%' height='calc(100vh - 64px)' alignItems='center' justifyContent='center' flexDirection='column'>
                                <Box display='flex' flexDirection='column' alignItems='center'>
                                    <div style={{ display: 'inline-block', textAlign: 'center' }}>
                                        <Typography variant="h6">
                                            Initialising chat, this may take several minutes especially for larger files...
                                        </Typography>
                                        <LinearProgress style={{ width: '100%' }} />
                                    </div>
                                </Box>
                            </Box>
                        }
                        {
                            !initialisingChat && !currentPDFFile &&
                            <Box display='flex' width='100%' height='calc(100vh - 64px)' alignItems='center' justifyContent='center' flexDirection='column'>
                                <FormControl variant="outlined" className={classes.chatbotSelector}>
                                    <InputLabel id="chatbot-selected-label-id">Chatbot</InputLabel>
                                    <Select
                                        labelId="chatbot-selected-label-id"
                                        id="chatbot-selected"
                                        value={selectedChatbot?.id || 'default'}
                                        onChange={e => {
                                            const selectedId = e.target.value as string;
                                            const matchingChatbot = chatbots?.find(c => c.id === selectedId);
                                            if (!matchingChatbot) {
                                                setSelectedChatbot(null);
                                                return;
                                            }
                                            setSelectedChatbot(matchingChatbot);
                                        }}
                                        label="Chatbot"
                                        style={{ minWidth: '50vw', width: '20vw', textAlign: 'center' }}
                                        MenuProps={{
                                            anchorOrigin: {
                                                vertical: 'bottom',
                                                horizontal: 'center',
                                            },
                                            transformOrigin: {
                                                vertical: 'top',
                                                horizontal: 'center',
                                            },
                                            getContentAnchorEl: null,
                                        }}
                                    >
                                    <MenuItem value="default">
                                        Default
                                    </MenuItem>
                                    {
                                        chatbots?.map(chatbot => {
                                            return <MenuItem key={chatbot.id} value={chatbot.id}>{chatbot.name}</MenuItem>
                                        })
                                    }
                                </Select>
                                </FormControl>
                                <Upload 
                                    scale={uploadScale}
                                    disabled={pdfChat === 0 || pdfChatMessage === 0}
                                    infoNode={
                                        <InfoText 
                                            isError={pdfChat === 0 || pdfChatMessage === 0} 
                                            message={(pdfChat > 0 && pdfChatMessage > 0) ? `${pdfChat} PDF Chat${pdfChat > 1 ? 's' : ''} remaining ${!!plusExpiryDate ? `until ${plusExpiryDate}` : 'this month'}` : (pdfChat === 0 ? "You've reached your PDF Chat limit for the month" : (pdfChatMessage === 0 ? "You have reached your PDF chat message limit for this month" : `Unlimited PDF Chats remaining ${!!plusExpiryDate ? `until ${plusExpiryDate}` : 'this month'}`))} 
                                        />
                                    } 
                                    paddingHorizontal='15vw' 
                                    setFile={async file => await handleDropFile(file)} 
                                    dropFileText='Drag and drop case study to start chat' 
                                    onDropRejected={rejectedFiles => {
                                        if (rejectedFiles.length === 0)
                                            return;
                                        if (rejectedFiles.length === 1) {
                                            showSnackbar(`PDF Chat only supports PDF files. The following file was rejected: ${rejectedFiles[0].name}`, 'error', false, 3000);
                                        } else {
                                            let nonAccepetedDroppedFilesStr = rejectedFiles.map((f, i) => i === rejectedFiles.length - 1 ? '' : f.name).join(", ");
                                            nonAccepetedDroppedFilesStr = nonAccepetedDroppedFilesStr.substring(0, nonAccepetedDroppedFilesStr.length - 1);
                                            nonAccepetedDroppedFilesStr += ` and ${rejectedFiles[rejectedFiles.length - 1].name}`;
                                            showSnackbar(`PDF Chat only supports PDF files. The following file was rejected: ${nonAccepetedDroppedFilesStr}`, 'error', false, 3000);
                                        }
                                    }}
                                    acceptedFiles={['.pdf']}
                                />
                            </Box>
                        }
                        {
                            !initialisingChat && currentPDFFile &&
                            <Grid container>
                                <Grid item xs={7}>
                                    <PDFChatPDFViewer file={currentPDFFile!} goToPage={goToPage} />
                                </Grid>
                                <Grid item xs={5}>
                                    <Box display='flex' width='100%' height='calc(100vh - 64px)' flexDirection='column'>
                                        <div style={{
                                            overflow: 'auto',
                                            flexGrow: 1,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'flex-end'
                                        }}>
                                            <Box display='flex' justifyContent='space-between' width='100%' alignItems='center' padding='8px' minHeight='50px'>
                                                <Box display='flex'>
                                                    <InfoText 
                                                        isError={pdfChatMessage === 0} 
                                                        message={pdfChatMessage > 0 ? `${pdfChatMessage} message${pdfChatMessage > 1 ? 's' : ''} remaining ${!!plusExpiryDate ? `until ${plusExpiryDate}` : 'this month'}` : (pdfChatMessage === 0 ? "You've reached your PDF Chat Message limit for the month" : `Unlimited messages remaining ${!!plusExpiryDate ? `until ${plusExpiryDate}` : 'this month'}`)} 
                                                    />
                                                </Box>
                                                <Box display='flex' alignItems='center'>
                                                    <Box width="8px"></Box> {/* This is to give some space between the buttons */}
                                                    <Tooltip title="Clear chat">
                                                        <IconButton onClick={initiateClearChat}>
                                                            <RotateLeftOutlined />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            </Box>
                                            <div style={{ overflow: 'auto', padding: '8px', flexGrow: 1 }} ref={chatContainerRef} >
                                                {
                                                    messages.filter(chatMessage => !!chatMessage && !!chatMessage.content).map((chatMessage, chatMessageIndex) => {
                                                        const messageSplit = chatMessage.content.split('\n');
                                                        return (
                                                            <>
                                                                <div 
                                                                    style={{
                                                                        marginBottom: '8px',
                                                                        display: 'flex', 
                                                                        flexDirection: chatMessage.role !== 'assistant' ? 'row-reverse' : 'row',
                                                                        alignItems: 'center',
                                                                    }}
                                                                    key={chatMessageIndex}
                                                                    ref={el => {
                                                                        if (!el)
                                                                            return;
                                                                        messageRefs.current[chatMessageIndex] = el
                                                                    }}
                                                                >
                                                                    <>
                                                                        <Box 
                                                                            style={{
                                                                                padding: '10px 15px',
                                                                                backgroundColor: chatMessage.role !== 'assistant' ? (darkMode ? '#444654' : '#EBEBEB') : (darkMode ? '#343541' : '#dfdfdf'),
                                                                                borderRadius: '18px',
                                                                                borderBottomRightRadius: chatMessage.role !== 'assistant' ? '3px' : '18px',
                                                                                borderBottomLeftRadius: chatMessage.role !== 'assistant' ? '18px' : '3px',
                                                                                maxWidth: '80%',
                                                                                wordWrap: 'break-word'
                                                                            }}
                                                                        >
                                                                            {
                                                                                messageSplit.map((txt, idx) => {
                                                                                    txt = txt.trim();
                                                                                    if (chatMessage.role === 'assistant') {
                                                                                        if (txt.endsWith('?'))
                                                                                            txt = txt.replaceAll(/\d+\./g, "");
                                                                                        
                                                                                        if (txt.endsWith('?')) {
                                                                                            return (
                                                                                                <React.Fragment key={idx}>
                                                                                                    <Box display='flex'>
                                                                                                        <Tooltip title={pdfChatMessage === 0 ? 'PDF Chat Message limit reached' : 'Ask question'}>
                                                                                                            <SendOutlined style={{cursor: pdfChatMessage === 0 ? 'default' : 'pointer', marginRight: '10px' }} onClick={async e => {
                                                                                                                await sendMessage(txt.replaceAll(/\d+\./g, ""))
                                                                                                            }} className={classes.sendIcon} />
                                                                                                        </Tooltip>
                                                                                                        <Typography style={{ whiteSpace: 'pre-wrap'}}>
                                                                                                            {txt}
                                                                                                            <br />
                                                                                                            {idx !== messageSplit.length - 1 && <br />}
                                                                                                        </Typography>
                                                                                                    </Box>
                                                                                                </React.Fragment>
                                                                                            )  
                                                                                        } else {
                                                                                            return (
                                                                                                <React.Fragment key={idx}>
                                                                                                    <Typography style={{ whiteSpace: 'pre-wrap'}}>
                                                                                                        {txt}
                                                                                                        <br />
                                                                                                        <br />
                                                                                                    </Typography>
                                                                                                </React.Fragment>
                                                                                            )  
                                                                                        }
                                                                                    }
                                                                                    if (idx === messageSplit.length - 1) {
                                                                                        return (
                                                                                            <React.Fragment key={idx}>
                                                                                                <Typography style={{ whiteSpace: 'pre-wrap'}}>{txt}</Typography>
                                                                                            </React.Fragment>
                                                                                        )  
                                                                                    }
                                                                                    return (
                                                                                        <React.Fragment key={idx}>
                                                                                            <Typography style={{ whiteSpace: 'pre-wrap'}}>{txt}</Typography>
                                                                                            <br />
                                                                                        </React.Fragment>
                                                                                    )
                                                                                })
                                                                            }
                                                                            {
                                                                                chatMessage.pageNumbers && chatMessage.pageNumbers.length > 0 && 
                                                                                <>
                                                                                    <Typography style={{ whiteSpace: 'pre-wrap'}}>Information sourced from: </Typography>
                                                                                    {
                                                                                        chatMessage.pageNumbers && [...new Set(chatMessage.pageNumbers)].sort((a, b) => a - b).map((pageNumber, pageNumberIdx) => {
                                                                                            if (chatMessage.pageNumbers && (chatMessage.pageNumbers.length === 1 || pageNumberIdx !== chatMessage.pageNumbers?.length - 1)) {
                                                                                                return (
                                                                                                    <>
                                                                                                        Page
                                                                                                        <Tooltip key={`${pageNumber}-elem-with-page`} title={`Go to Page ${pageNumber}`}>
                                                                                                            <Badge 
                                                                                                                onClick={() => {
                                                                                                                    setGoToPage(pageNumber - 1);
                                                                                                                    setTimeout(() => setGoToPage(-1), 100);
                                                                                                                }} 
                                                                                                                className={classes.pageBadge} 
                                                                                                                badgeContent={pageNumber}
                                                                                                                color="primary" 
                                                                                                            />
                                                                                                        </Tooltip>
                                                                                                    </>
                                                                                                )
                                                                                            }
                                                                                            return (
                                                                                                <>
                                                                                                    and Page
                                                                                                    <Tooltip key={`${pageNumber}-elem-with-page`} title={`Go to Page ${pageNumber}`}>
                                                                                                        <Badge 
                                                                                                            onClick={() => {
                                                                                                                setGoToPage(pageNumber - 1);
                                                                                                                setTimeout(() => setGoToPage(-1), 100);
                                                                                                            }} 
                                                                                                            className={classes.pageBadge} 
                                                                                                            badgeContent={pageNumber}
                                                                                                            color="primary" 
                                                                                                        />
                                                                                                    </Tooltip>
                                                                                                </>
                                                                                            )
                                                                                        })
                                                                                    }
                                                                                </>
                                                                            }
                                                                        </Box>
                                                                        {
                                                                            pdfChatMessage !== 0 && !!messages && messages.length >= 2 && messages[messages.length - 1].role === "assistant" && chatMessageIndex === messages.length - 1 &&
                                                                            <Tooltip title="Regenerate last response" onClick={async () => await regenerateLastResponse()}>
                                                                                <IconButton>
                                                                                    <CachedOutlined />
                                                                                </IconButton>
                                                                            </Tooltip>
                                                                        }
                                                                    </>
                                                                </div>
                                                                <Box display='flex' flexDirection='column'>
                                                                    {
                                                                        chatMessage?.nextQuestions?.map((nextQuestion, nextQuestionIndex) => {
                                                                            return (
                                                                                <Button 
                                                                                    key={`nextQuestion-chatMessage${chatMessage.id}-index${nextQuestionIndex}`}
                                                                                    onClick={() => sendMessage(nextQuestion)}
                                                                                    variant="outlined"
                                                                                    style={{
                                                                                        marginTop: '5px',
                                                                                        fontSize: 11,
                                                                                        marginBottom: '5px',
                                                                                        textTransform: 'none',
                                                                                        justifyContent: 'flex-start',
                                                                                        alignItems: 'center',
                                                                                        width: 'fit-content',
                                                                                        padding: '6px 12px',
                                                                                    }}
                                                                                >
                                                                                    {nextQuestion}
                                                                                </Button>
                                                                            )
                                                                        })
                                                                    }
                                                                </Box>
                                                            </>
                                                        )
                                                    })
                                                }
                                                {
                                                    messageWriting && messageBeingWritten &&
                                                    <div 
                                                        style={{
                                                            marginBottom: '8px',
                                                            display: 'flex', 
                                                            flexDirection: 'row',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <Box 
                                                            style={{
                                                                padding: '10px 15px',
                                                                backgroundColor: (darkMode ? '#343541' : '#dfdfdf'),
                                                                borderRadius: '18px',
                                                                borderBottomRightRadius: '18px',
                                                                borderBottomLeftRadius: '3px',
                                                                maxWidth: '80%',
                                                                wordWrap: 'break-word'
                                                            }}
                                                        >
                                                            {
                                                                messageBeingWrittenSplit.map((txt, idx) => {
                                                                    txt = txt.trim();
                                                                    if (txt.endsWith('?')) {
                                                                        txt = txt.replaceAll(/\d+\./g, "");
                                                                        return (
                                                                            <React.Fragment key={idx}>
                                                                                <Box display='flex'>
                                                                                    <Tooltip title={pdfChatMessage === 0 ? 'PDF Chat Message limit reached' : 'Ask question'}>
                                                                                        <SendOutlined style={{cursor: pdfChatMessage === 0 ? 'default' : 'pointer', marginRight: '10px' }} className={classes.sendIconDisabled} />
                                                                                    </Tooltip>
                                                                                    <Typography style={{ whiteSpace: 'pre-wrap'}}>
                                                                                        {txt}{idx === messageBeingWrittenSplit.length - 1 && <span style={{ backgroundColor: darkMode ? 'white' : 'black' }} className="cursor" />}
                                                                                        {
                                                                                            idx !== messageBeingWrittenSplit.length - 1 &&
                                                                                            <>
                                                                                                <br />
                                                                                                <br />
                                                                                            </>
                                                                                        }
                                                                                    </Typography>
                                                                                </Box>
                                                                            </React.Fragment>
                                                                        )  
                                                                    }
                                                                    return (
                                                                        <React.Fragment key={idx}>
                                                                            <Typography style={{ whiteSpace: 'pre-wrap'}}>
                                                                                {txt}{idx === messageBeingWrittenSplit.length - 1 && <span style={{ backgroundColor: darkMode ? 'white' : 'black' }} className="cursor" />}
                                                                                {
                                                                                    idx !== messageBeingWrittenSplit.length - 1 &&
                                                                                    <>
                                                                                        <br />
                                                                                        <br />
                                                                                    </>
                                                                                }
                                                                            </Typography>
                                                                        </React.Fragment>
                                                                    )  
                                                                })
                                                            }
                                                        </Box>
                                                    </div>
                                                }
                                                {
                                                    messagePending && 
                                                    <Box 
                                                        style={{
                                                            marginBottom: '8px',
                                                            display: 'flex', 
                                                            flexDirection: 'row',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <Box 
                                                            style={{
                                                                padding: '10px 15px',
                                                                backgroundColor: darkMode ? '#343541' : '#dfdfdf',
                                                                borderRadius: '18px',
                                                                borderBottomRightRadius: '18px',
                                                                borderBottomLeftRadius: '3px',
                                                                maxWidth: '80%',
                                                                wordWrap: 'break-word',
                                                                display: 'flex'
                                                            }}
                                                        >
                                                            <div style={{ paddingLeft: '20px', paddingRight: '20px', paddingTop: '10px', paddingBottom: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                                {summaryBeingGenerated && <div style={{ marginBottom: '5px' }}>Generating summary...<br /></div>}
                                                                <div className="dot-flashing"></div>
                                                            </div>
                                                        </Box>
                                                    </Box>
                                                }
                                                {
                                                    showScrollToBottom &&
                                                    <Tooltip title="Scroll to bottom of chat" onClick={scrollToBottomOfChat}>
                                                        <IconButton className={classes.scrollToBottomButton}>
                                                            <ArrowDownwardOutlinedIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                }
                                                <div ref={bottomChatRef}></div>
                                            </div>
                                        </div>
                                        <Box marginLeft='10px' marginRight='10px'>
                                            <TextField 
                                                disabled={pdfChatMessage === 0 || messagePending || messageWriting}
                                                onKeyDown={async e => {
                                                    if (e.keyCode === 13) {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        await sendMessage();
                                                    }
                                                }}
                                                multiline 
                                                value={userTypedMessage} 
                                                onChange={e => setUserTypedMessage(e.target.value)} 
                                                placeholder="Send a message" 
                                                style={{
                                                    marginBottom: '10px',
                                                    width: '100%',
                                                    borderRadius: '20px',
                                                    backgroundColor: '#EBEBEB',
                                                    padding: '10px',
                                                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08)',
                                                    border: '1px solid #ccc',
                                                    resize: 'vertical',
                                                    minHeight: '100px', // Adjust the minimum height as needed
                                                }}
                                                InputProps={{
                                                    endAdornment:
                                                        <Tooltip title={pdfChatMessage === 0 ? 'PDF Chat Message limit reached' : 'Send'}>
                                                            <SendOutlined style={{cursor: pdfChatMessage === 0 ? 'default' : 'pointer'}} onClick={async e => {
                                                                if (pdfChatMessage === 0) {
                                                                    showSnackbar('You have reached your PDF chat message limit for the month', 'error', false, 3000);
                                                                    return;
                                                                }
                                                                if (messagePending || messageWriting) {
                                                                    showSnackbar('Please wait for the chatbot to finish before sending another message', 'info', false, 3000);
                                                                    return;
                                                                }
                                                                await sendMessage();
                                                            }} className={classes.sendIcon} />
                                                        </Tooltip>
                                                }} 
                                            />
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        }
                    </>
                </Grid>
            </Grid>
            {
                confirmationModalOpen &&
                <CustomDialog 
                    open={confirmationModalOpen} 
                    content={confirmationModalContent} 
                    title={confirmationModalTitle} 
                    setOpen={setConfirmationModalOpen}
                    onCancel={onConfirmationModalCancel}
                    proceedText={confirmationModalProceedText}
                    onProceed={async () => {
                        if (onConfirmationModalProceed)
                            await onConfirmationModalProceed();
                    }}
                />
            }
            {
                formDialogOpen &&
                <FormDialog
                    open={formDialogOpen}
                    setOpen={setFormDialogOpen}
                    title={formDialogTitle}
                    content={formDialogContent}
                    handleProceed={formDialogOnProceed}
                    handleCancel={formDialogOnCancel}
                    hasError={formDialogHasError}
                    setHasError={setFormDialogHasError}
                    helperText={formDialogHelperText}
                    setHelperText={setFormDialogHelperText}
                    proceedText={formDialogProceedText}
                    cancelText={formDialogCancelText}
                    contentPlaceholder={formDialogPlaceholder}
                    initialValue={formDialogInitialValue}
                />
            }
            <Backdrop className={classes.backdrop} open={loading}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </>
    )
}

export default PDFChat;