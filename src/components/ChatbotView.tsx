import { Backdrop, Box, Button, CircularProgress, LinearProgress, TextField, Theme, Tooltip, Typography, makeStyles } from '@material-ui/core'
import React, { useEffect, useState } from 'react'
import { DropzoneArea } from 'material-ui-dropzone';
import { CloseOutlined, PlayCircleFilledOutlined, RotateLeftOutlined } from '@material-ui/icons';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import showSnackbar from '../utils/show-snackbar';
import '../index.css';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { firestore, storage } from '../firebase';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { useDispatch } from 'react-redux';
import { retrieveUserChatbots } from '../actions/retrieve-user-chatbots.action';
import authorisedRequest from '../utils/authorisedRequest';
import generateRandomId from '../utils/generate-random-id';
import { IUserChatBot } from '../models/user-chatbot';
import getAppID from '../utils/get-app-id';
import { useAuth } from '../AuthProvider';
import { retrieveChatbots } from '../actions/retrieve-chatbots.action';

const useStyles = makeStyles((theme: Theme) => ({
    dropZone: {
        borderRadius: theme.spacing(2),
        padding: '50px'
    },
    dashed: {
        backgroundImage: (props: { darkMode: boolean}) => `radial-gradient(${props.darkMode ? 'white' : 'black'} 0%, ${props.darkMode ? 'white' : 'black'} 16%, transparent 42%)`
    },
    backdrop: {
        zIndex: theme.zIndex.drawer + 1,
        color: '#fff',
    },
    closeIcon: {
        cursor: 'pointer',
        '&:hover': {
          opacity: 0.6,
          transition: '0.4s'
        },
    }
}));

interface ChatbotViewProps {
    chatbot?: IUserChatBot;
    onClose?: () => void;
}

interface IFileWithMetadata extends File {
    metadata: {
        uniqueId: string;
    }
}

const ChatbotView: React.FC<ChatbotViewProps> = ({ chatbot, onClose }) => {
    const { darkMode } = useSelector((state: RootState) => state.theme);
    const classes = useStyles({ darkMode });
    const [chatBotName, setChatBotName] = useState("");
    const [calibrationMessage, setCalibrationMessage] = useState("");
    const [dropzoneMounted, setDropzoneMounted] = useState(true);
    const [creationInProgress, setCreationInProgress] = useState(false);
    const [creationProgressValue, setCreationProgressValue] = useState(0);
    const [loading, setLoading] = useState(false);
    const [initialFiles, setInitialFiles] = useState<IFileWithMetadata[]>([]);
    const { user } = useAuth();

    const dispatch = useDispatch();

    const [files, setFiles] = useState<IFileWithMetadata[]>([]);
    
    const resetComponent = () => {
        if (!!chatbot) {
            setFiles(initialFiles);
            setChatBotName(chatbot.name);
            if (!!chatbot.calibrationMessage)
                setCalibrationMessage(chatbot.calibrationMessage);
            setDropzoneMounted(false);
            setTimeout(() => setDropzoneMounted(true), 1);
            return;
        }
        resetComponentHelper();
    };

    const loadChatbot = async (chatbot: IUserChatBot) => {
        try {
            setLoading(true);
            setChatBotName(chatbot.name);
            if (!!chatbot.calibrationMessage)
                setCalibrationMessage(chatbot.calibrationMessage);
            const filesUsed = [] as IFileWithMetadata[];
            for (const fileUsed of chatbot.filesUsed) {
                try {
                    const response = await fetch(fileUsed.url);
                    const data = await response.blob();
                    const file = new File([data], fileUsed.name, {
                        type: data.type,
                    });
                    const mappedFile = file as IFileWithMetadata;
                    mappedFile.metadata = { uniqueId: fileUsed.storedFilename };
                    filesUsed.push(mappedFile);
                } catch (fileRetrievalError: any) {
                    console.error(fileRetrievalError)
                }
            }
            setInitialFiles(filesUsed);
            setFiles(filesUsed);
            setDropzoneMounted(false);
            setTimeout(() => setDropzoneMounted(true), 1);
        } catch (error: any) {
            console.error(error);
            showSnackbar(`An error occurred whilst loading the chatbot: ${chatbot.name}. Please try again later`, 'error', false, 3000);
        } finally {
            setLoading(false);
        }
    }

    const resetComponentHelper = () => {
        setChatBotName("");
        setCalibrationMessage("");
        setCreationInProgress(false);
        setCreationProgressValue(0);
        setFiles([]);
        setInitialFiles([]);

        setDropzoneMounted(false);
        setTimeout(() => setDropzoneMounted(true), 1);
    }

    useEffect(() => {
        if (!chatbot)
            return;
        resetComponentHelper();
        loadChatbot(chatbot);
    }, [chatbot])

    const editChatbot = async () => {
        if (!user)
            return;
        const appId = await getAppID(user)
        if (!chatbot) {
            showSnackbar('You are not in edit mode!', 'error', false, 3000);
            return;
        }
        if (chatBotName.trim() === "") {
            showSnackbar('Please enter a chatbot name', 'info', false, 3000);
            return;
        }
        const q = query(
            collection(firestore, 'USERS', appId, 'CREATED_CHATBOTS'),
            where('name', '==', chatBotName),
            where('status', '==', 'COMPLETED')
        )
        const chatbotsWithSameNameDocRefs = await getDocs(q);
        const chatbotsWithSameNameDocs = chatbotsWithSameNameDocRefs.docs.filter(doc => doc.id !== chatbot.id).map(doc => doc.data())
        if (chatbotsWithSameNameDocs.some(bot => bot.name === chatBotName)) {
            showSnackbar(`There already exists a chatbot with the name: ${chatBotName}`, 'error', false, 3000);
            return;
        }
        showSnackbar(`Starting edit of chatbot: ${chatBotName}. Please do not navigate away from this page`, 'info', false, 3000);
        setCreationInProgress(true);
        setCreationProgressValue(0);
        try {
            let now = new Date();
            const updateChatbotDoc = { 
                name: chatBotName,
                status: 'IN_PROGRESS',
                timeLastModified: now
            } as any;
            if (calibrationMessage.trim() !== "")
                updateChatbotDoc.calibrationMessage = calibrationMessage;
            updateChatbotDoc.id = chatbot.id;
            updateChatbotDoc.appId = appId;
            await authorisedRequest({
                method: 'POST',
                url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/update',
                data: updateChatbotDoc
            });

            const removedFiles = [] as IFileWithMetadata[];
            const addedFiles = [] as IFileWithMetadata[];
            for (const initialFile of initialFiles) {
                if (!files.some(file => file.metadata.uniqueId === initialFile.metadata.uniqueId))
                    removedFiles.push(initialFile);
            }
            for (const file of files) {
                if (!initialFiles.some(initialFile => initialFile.metadata.uniqueId === file.metadata.uniqueId))
                    addedFiles.push(file);
            } 

            let progress = 0;
            const totalFilesLength = removedFiles.length + addedFiles.length;
            let progressBuffer = totalFilesLength > 0 ? Math.round(100 / totalFilesLength) : 0;

            for (const removedFile of removedFiles) {
                try {
                    await authorisedRequest({
                        method: 'POST',
                        url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/remove/file',
                        data: {
                            chatbotId: chatbot.id,
                            storedFilename: removedFile.metadata.uniqueId,
                            appId
                        }
                    });
                } catch (error: any) {
                    console.error(error);
                    showSnackbar(`An error occurred whilst deleting the file: ${removedFile.name} for the chatbot: ${chatBotName}. Please check logs`, 'error', false, 3000);
                } finally {
                    progress += progressBuffer;
                    setCreationProgressValue(progress);
                }
            }


            for (const addedFile of addedFiles) {
                try {
                    const storedFilename = addedFile.metadata.uniqueId;
                    const storageRef = ref(storage, storedFilename);
                    await uploadBytes(storageRef, addedFile);
                    const fileUrl = await getDownloadURL(storageRef);

                    await authorisedRequest({
                        method: 'POST',
                        url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/ingest/file',
                        data: {
                            chatbotId: chatbot.id,
                            fileUrl,
                            fileName: addedFile.name,
                            storedFilename,
                            appId
                        }
                    });
                } catch (error: any) {
                    console.error(error);
                    showSnackbar(`An error occurred whilst ingesting the file: ${addedFile.name} for the chatbot: ${chatBotName}. Please check logs`, 'error', false, 3000);
                } finally {
                    progress += progressBuffer;
                    setCreationProgressValue(progress);
                }
            }
            now = new Date();
            await authorisedRequest({
                method: 'POST',
                url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/update',
                data: {
                    id: chatbot.id,
                    status: 'COMPLETED',
                    appId
                }
            });
            dispatch<any>(retrieveUserChatbots(user, false));
            dispatch<any>(retrieveChatbots(user));
            showSnackbar(`Successsfully created the chatbot: ${chatBotName}`, 'success', false, 3000);
            resetComponent();
        } catch (error: any) {
            console.error(error);
            showSnackbar(`An error occurred whilst creating the chatbot: ${chatBotName}. `, 'error', false, 3000);
        }
    }

    const createChatBot = async () => {
        if (!user)
            return;
        const appId = await getAppID(user);
        if (chatBotName.trim() === "") {
            showSnackbar('Please enter a chatbot name', 'info', false, 3000);
            return;
        }
        const q = query(
            collection(firestore, 'USERS', appId, 'CREATED_CHATBOTS'),
            where('name', '==', chatBotName),
            where('status', '==', 'COMPLETED')
        )
        const chatbotsWithSameNameDocRefs = await getDocs(q);
        const chatbotsWithSameNameDocs = chatbotsWithSameNameDocRefs.docs.map(doc => doc.data())
        if (chatbotsWithSameNameDocs.some(bot => bot.name === chatBotName)) {
            showSnackbar(`There already exists a chatbot with the name: ${chatBotName}`, 'error', false, 3000);
            return;
        }
        showSnackbar(`Starting creation of chatbot: ${chatBotName}. Please do not navigate away from this page`, 'info', false, 3000);
        setCreationInProgress(true);
        setCreationProgressValue(0);
        try {
            let progress = 0;
            let progressBuffer = files.length > 0 ? Math.round(100 / files.length) : 0;
            const newChatbotDoc = { 
                timeCreationStarted: new Date(), 
                name: chatBotName
            } as any;
            if (calibrationMessage && calibrationMessage.trim() !== "")
                newChatbotDoc.calibrationMessage = calibrationMessage;
            newChatbotDoc.appId = appId;
            const { data } = await authorisedRequest({
                method: 'POST',
                url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/create',
                data: newChatbotDoc
            });
            const chatbotId = data.id;
            for (let i = 0; i < files.length; ++i) {
                const file = files[i];
                try {
                    const storedFilename = file.metadata.uniqueId;
                    const storageRef = ref(storage, storedFilename);
                    const fileWithoutMetadata = file as File;
                    await uploadBytes(storageRef, fileWithoutMetadata);
                    const fileUrl = await getDownloadURL(storageRef);

                    await authorisedRequest({
                        method: 'POST',
                        url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/ingest/file',
                        data: {
                            chatbotId,
                            fileUrl,
                            fileName: file.name,
                            storedFilename,
                            appId
                        }
                    });
                } catch (error: any) {
                    console.error(error);
                    showSnackbar(`An error occurred whilst ingesting the file: ${file.name} for the chatbot: ${chatBotName}. Please check logs`, 'error', false, 3000);
                } finally {
                    progress += progressBuffer;
                    setCreationProgressValue(progress);
                }
            }
            const now = new Date();
            await authorisedRequest({
                method: 'POST',
                url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/update',
                data: {
                    id: chatbotId,
                    timeCreationEnded: now,
                    timeCreated: now,
                    timeLastModified: now,
                    status: 'COMPLETED',
                    appId
                }
            });
            dispatch<any>(retrieveUserChatbots(user, false));
            dispatch<any>(retrieveChatbots(user));
            resetComponent();
            showSnackbar(`Successsfully created the chatbot: ${chatBotName}`, 'success', false, 3000);
        } catch (error: any) {
            console.error(error);
            showSnackbar(`An error occurred whilst creating the chatbot: ${chatBotName}. `, 'error', false, 3000);
        }
    }

    return (
        <Box height='calc(100vh - 64px)' width='100%' display='flex' justifyContent='center' style={{ overflow: 'auto' }}>
            <Box width='95%' marginTop='2vh'>
                <Box>
                    <Box display='flex'>
                        <Box flexGrow={1}>
                            <Typography style={{ fontWeight: 100, fontSize: 15, textAlign: 'center' }} gutterBottom>
                                Enter your chatbot's name (e.g. Australian Criminal Law)
                            </Typography>
                        </Box>
                        {
                            !!chatbot &&
                            <Box>
                                <Tooltip title="Close">
                                    <CloseOutlined className={classes.closeIcon} onClick={onClose} />
                                </Tooltip>
                            </Box>
                        }
                    </Box>
                    <TextField 
                        onKeyDown={async e => {
                            if (e.keyCode === 13) {
                                e.preventDefault();
                                e.stopPropagation();
                            }
                        }}
                        autoFocus
                        variant='outlined'
                        value={chatBotName} 
                        onChange={e => setChatBotName(e.target.value)} 
                        placeholder="Chatbot name" 
                        style={{
                            width: '100%',
                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08)',
                            fontSize: 15
                        }}
                        InputProps={{
                            style: {
                                fontSize: 12
                            }
                        }}
                    />
                </Box>
                <Box marginTop='3vh'>
                    <Typography style={{ fontWeight: 100, fontSize: 15, textAlign: 'center' }} gutterBottom>
                        Enter the Chatbot's calibration message. If left blank, this calibration message will not be applied.
                    </Typography>
                    <Typography style={{ fontWeight: 100, fontSize: 12, textAlign: 'center' }} gutterBottom>
                        e.g. "You are an Australian law legal assistant that will answer questions regarding solely Australian Law"
                    </Typography>
                    <TextField 
                        onKeyDown={async e => {
                            if (e.keyCode === 13) {
                                e.preventDefault();
                                e.stopPropagation();
                            }
                        }}
                        InputProps={{
                            style: {
                                fontSize: 12
                            }
                        }}
                        variant='outlined'
                        value={calibrationMessage} 
                        onChange={e => setCalibrationMessage(e.target.value)} 
                        placeholder="Calibration message" 
                        style={{
                            width: '100%',
                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08)'
                        }}
                    />
                </Box>
                <Box marginTop='3vh'>
                    <Typography variant='h6' style={{ fontWeight: 100, fontSize: 15, textAlign: 'center' }} gutterBottom>
                        Upload the information you want this chatbot to have access to
                    </Typography>
                    {
                        dropzoneMounted &&
                        <>
                            <DropzoneArea
                                dropzoneText='Click or drag and drop the PDF files you want this chatbot to have access to'
                                acceptedFiles={['.pdf']}
                                classes={{
                                    root: classes.dropZone
                                }}
                                initialFiles={initialFiles}
                                filesLimit={20}
                                clearOnUnmount={true}
                                maxFileSize={100000000000}
                                showAlerts={false}
                                showFileNames={true}
                                onDrop={droppedFiles => {
                                    const mappedFiles = droppedFiles.map(droppedFile => {
                                        const mappedFile = droppedFile as IFileWithMetadata;
                                        mappedFile.metadata = { uniqueId: `${generateRandomId()}.pdf` };
                                        return mappedFile;
                                    })
                                    setFiles(prev => [...prev, ...mappedFiles])
                                }}
                                onDelete={deletedFile => {
                                    if (!('metadata' in deletedFile))
                                        return;
                                    const mappedFile = deletedFile as IFileWithMetadata;
                                    setFiles(prev => prev.filter(f => f.metadata.uniqueId !== mappedFile.metadata.uniqueId))
                                }}
                            />
                            {
                                creationInProgress &&
                                <Box display="flex" alignItems="center" flexDirection='column' marginTop='1vh'>
                                    <Box minWidth={35} marginBottom='1vh'>
                                        <Typography variant="body2">{`${creationProgressValue}% complete`}</Typography>
                                    </Box>
                                    <Box width="100%" mr={1} marginBottom='1vh'>
                                        <LinearProgress classes={{
                                            dashedColorPrimary: classes.dashed,
                                        }} style={{ color: 'white' }} value={creationProgressValue} variant="buffer" valueBuffer={0} />
                                    </Box>
                                </Box>
                            }
                        </>
                    }
                </Box>
                <Box display='flex' justifyContent='center' width='100%' marginTop='2vh' paddingBottom='2vh'>
                    <Button 
                        variant={darkMode ? 'contained' : 'outlined'}
                        style={{ marginRight: '5px', width: '300px', fontSize: 12, fontWeight: 100 }} 
                        onClick={async () => {
                            if (!chatbot) 
                                await createChatBot();
                            else
                                await editChatbot();
                        }}
                        startIcon={<PlayCircleFilledOutlined />}
                        color="primary"
                        disabled={creationInProgress}
                    >
                        Initiate {!!chatbot ? 'Edit' : 'Creation'}
                    </Button>
                    <Button 
                        variant={darkMode ? 'contained' : 'outlined'}
                        color="secondary" 
                        style={{marginLeft: '5px', width: '300px', fontSize: 12, fontWeight: 100 }}
                        onClick={resetComponent}
                        startIcon={<RotateLeftOutlined />}
                        disabled={creationInProgress}
                    >
                        Reset
                    </Button>
                </Box>
            </Box>
            <Backdrop className={classes.backdrop} open={loading}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </Box>
    )
}

export default ChatbotView;