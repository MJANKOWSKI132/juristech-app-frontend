import { Button, Checkbox, FormControlLabel,  Typography,  makeStyles } from '@material-ui/core';
import React, { useState, useEffect, ReactElement } from 'react'
import { PdfJs, RenderPage, RenderPageProps, Viewer, Worker } from '@react-pdf-viewer/core';
import { ToolbarProps, defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import { pageNavigationPlugin } from '@react-pdf-viewer/page-navigation';
import extractTextFromPDF from '../utils/extractTextFromPDF';
import { TokenInformation } from '../models/token-information';
import type { ToolbarSlot, TransformToolbarSlot } from '@react-pdf-viewer/toolbar';
import type { RenderThumbnailItemProps } from '@react-pdf-viewer/thumbnail';
import { thumbnailPlugin } from '@react-pdf-viewer/thumbnail';
import '../index.css';
import ConditionalTooltip from './ConditionalTooltip';
import { eventBus } from '../utils/event-bus';
import showSnackbar from '../utils/show-snackbar';
import useReadingIndicatorPlugin from './readingIndicatorPlugin';
import LinearProgressWithLabel from './LinearProgressWithLabel';

const useStyles = makeStyles({
    zoomIcon: {
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.6,
        transition: '0.4s'
      },
    },
    blackLabelText: {
        color: 'black',
        fontSize: '12px'
    },
    blackCheckbox: {
        color: 'black', // The color for the checkbox tick
        '&$checked': {
          color: 'black', // The color for the checkbox tick when checked
        },
        fontSize: '12px'
    },
    checked: {},
    submitButton: {
        '&:hover': {
            transition: '0.2s',
            opacity: 0.8,
            scale: 1.1
        }
    }
});

interface PdfViewerProps {
    file: File;
    setAnalysisContent: (content: string, caseIdentifier: string) => void;
    setLoading: (loading: boolean) => void;

    numTokensSelected: number;
    setNumTokensSelected: React.Dispatch<React.SetStateAction<number>>;

    numWordsSelected: number;
    setNumWordsSelected: React.Dispatch<React.SetStateAction<number>>;

    selectedPages: number[];
    setSelectedPages: React.Dispatch<React.SetStateAction<number[]>>;

    prefixWord: string;
    submitButtonText: string;
}

const PdfViewer: React.FC<PdfViewerProps> = ({ 
    file, 
    setAnalysisContent, 
    setLoading, 
    numWordsSelected, 
    setNumWordsSelected,
    numTokensSelected,
    setNumTokensSelected,
    selectedPages,
    setSelectedPages,
    prefixWord,
    submitButtonText
}) => {
    const classes = useStyles();
    const [fileArray, setFileArray] = useState<Uint8Array>();
    const [tokenInformationMap, setTokenInformationMap] = useState<Map<number, TokenInformation>>()

    useEffect(() => {
        const loadPdfFile = async () => {
            setLoading(true);
            const arrayBuffer = await file.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);
            setFileArray(uint8Array)
            const map = await extractTextFromPDF(new Uint8Array(await file.arrayBuffer()));
            setTokenInformationMap(map);
            setLoading(false);
        };
    
        loadPdfFile();
    }, []);

    const handlePageSelection = (pageIndex: number) => {
        if (numTokensSelected + tokenInformationMap!.get(pageIndex)!.numTokens > 13500 && !selectedPages.includes(pageIndex)) {
            showSnackbar("You have reached the token limit, Please deselect a selected page to select this page", 'error', false);
            return;
        }
        const pageIsSelected = selectedPages.includes(pageIndex);
        setSelectedPages(prevSelectedPages => {
            if (pageIsSelected) {
                return prevSelectedPages.filter(page => page !== pageIndex);
            } else {
                return [...prevSelectedPages, pageIndex];
            }
        })
        setNumWordsSelected(prevNumWordsSelected => {
            if (pageIsSelected) {
                return prevNumWordsSelected - tokenInformationMap!.get(pageIndex)!.numWords;
            } else {
                return prevNumWordsSelected + tokenInformationMap!.get(pageIndex)!.numWords;
            }
        })
        setNumTokensSelected(prevNumTokensSelected => {
            if (pageIsSelected) {
                return prevNumTokensSelected - tokenInformationMap!.get(pageIndex)!.numTokens;
            } else {
                return prevNumTokensSelected + tokenInformationMap!.get(pageIndex)!.numTokens;
            }
        })
    }

    const submitForAnalysis = async () => {
        if (numTokensSelected > 13500) {
            window.alert("You have selected too many tokens!");
            return;
        }
        let contentToBeAnalysed = "";
        for (const selectedPageIndex of selectedPages) {
            contentToBeAnalysed += tokenInformationMap!.get(selectedPageIndex)!.content;
        }
        setAnalysisContent(contentToBeAnalysed, file.name);
    }
    
    const renderThumbnailItem = (props: RenderThumbnailItemProps) => (
        <div
            key={props.pageIndex}
            className="custom-thumbnail-item"
            data-testid={`thumbnail-${props.pageIndex}`}
            style={{
                backgroundColor: props.pageIndex === props.currentPage ? 'rgb(142,142,142)' : '#fff',
                cursor: 'pointer',
                padding: '0.5rem',
                width: '100%',
            }}
        >
            <div style={{ marginBottom: '0.5rem' }} onClick={props.onJumpToPage}>
                {props.renderPageThumbnail}
            </div>
            <div
                style={{
                    alignItems: 'center',
                    display: 'flex',
                    justifyContent: 'center',
                    margin: '0 auto',
                    width: '200px',
                }}
            >
                <FormControlLabel
                    control={
                        <ConditionalTooltip 
                            key={props.pageIndex}
                            condition={numTokensSelected + (tokenInformationMap?.get(props.pageIndex)?.numTokens || 0) > 13500 && !selectedPages.includes(props.pageIndex + 1)}
                            title="You have reached the word limit"
                        >
                            <Checkbox 
                                checked={selectedPages.includes(props.pageIndex + 1)} 
                                onChange={() => handlePageSelection(props.pageIndex + 1)} 
                                name="selectedPage" 
                                classes={{
                                    root: classes.blackCheckbox,
                                    checked: classes.checked,
                                }}
                            />
                        </ConditionalTooltip>
                    }
                    label={<span className={classes.blackLabelText}>{prefixWord} Page {props.renderPageLabel}?</span>}
                />
            </div>
        </div>
    );

    const transform: TransformToolbarSlot = (slot: ToolbarSlot) => ({
        ...slot,
        Download: () => <></>,
        DownloadMenuItem: () => <></>,
        EnterFullScreen: () => <></>,
        EnterFullScreenMenuItem: () => <></>,
        SwitchTheme: () => <></>,
        SwitchThemeMenuItem: () => <></>,
        PrintMenuItem: () => <></>,
        OpenMenuItem: () => <></>,
        Open: () => <></>,
        Print: () => <></>
    });

    const readingIndicatorPluginInstance = useReadingIndicatorPlugin();
    const { ReadingIndicator } = readingIndicatorPluginInstance;
    
    const renderToolbar = React.useCallback((Toolbar: (props: ToolbarProps) => ReactElement) => (
        <>
            <Toolbar>
                {renderDefaultToolbar(transform)}
            </Toolbar>
            <div
                style={{
                    bottom: '-0.25rem',
                    position: 'absolute',
                    left: 0,
                    // Take the full width of toolbar
                    width: '100%',
                }}
            >
                <ReadingIndicator />
            </div>
        </>
    ), []);

    const defaultLayoutPluginInstance = defaultLayoutPlugin({
        renderToolbar,
        sidebarTabs: defaultTabs => []
    });

    const { renderDefaultToolbar } = defaultLayoutPluginInstance.toolbarPluginInstance;
    const thumbnailPluginInstance = thumbnailPlugin();
    const { Thumbnails } = thumbnailPluginInstance;

    return (
        <div style={{width: '100%', height: '100%', overflowY: 'hidden'}}>
            {
                fileArray &&
                <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.8.162/build/pdf.worker.min.js">
                    <div
                        style={{
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            display: 'flex',
                            height: 'calc(100vh - 135px)',
                        }}
                    >
                        <div
                            style={{
                                borderRight: '1px solid rgba(0, 0, 0, 0.1)',
                                width: '20%',
                                color: 'black'
                            }}
                        >
                            <Typography
                                style={{
                                    color: '#fff',
                                    textAlign: 'center'
                                }}
                            >
                                {`${numWordsSelected} words selected`}
                            </Typography>
                            <LinearProgressWithLabel value={Math.round(numTokensSelected / 135)} />
                            <Thumbnails renderThumbnailItem={renderThumbnailItem} />
                        </div>
                        <div
                            style={{
                                flex: 1,
                                overflow: 'hidden',
                            }}
                        >
                            <Viewer
                                fileUrl={fileArray}
                                plugins={[thumbnailPluginInstance, defaultLayoutPluginInstance, readingIndicatorPluginInstance]}
                                defaultScale={1}
                            />
                        </div>
                        <Button 
                            onClick={submitForAnalysis} 
                            variant="contained" 
                            style={{
                                fontSize: '15px', 
                                position: 'absolute',
                                bottom: '85px',
                                right: '35px',
                                backgroundColor: 'rgb(66,66,66)',
                                color: '#fff'
                            }}
                            className={classes.submitButton}
                        >
                            {submitButtonText}
                        </Button>
                    </div>

                </Worker>
            }
        </div>
    )
}

export default PdfViewer