import { Button, Checkbox, FormControlLabel,  makeStyles } from '@material-ui/core';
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

interface PdfViewerProps {
    file: File;
    setAnalysisContent: (content: string, caseIdentifier: string) => void;
    setLoading: (loading: boolean) => void;
}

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
    checked: {}, // Required to make the "&$checked" selector work
});

const PdfViewer: React.FC<PdfViewerProps> = ({ file, setAnalysisContent, setLoading }) => {
    const classes = useStyles();
    const [fileArray, setFileArray] = useState<Uint8Array>();
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [tokenInformationMap, setTokenInformationMap] = useState<Map<number, TokenInformation>>()
    const [numWordsSelected, setNumWordsSelected] = useState(0);
    const [numTokensSelected, setNumTokensSelected] = useState(0);

    useEffect(() => {
        // Load the PDF file and get the number of pages
        const loadPdfFile = async () => {
            setLoading(true);
            const arrayBuffer = await file.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);
            setFileArray(uint8Array)
            const map = await extractTextFromPDF(new Uint8Array(await file.arrayBuffer()));
            setTokenInformationMap(map);
            setLoading(false);
        //   const pdf = await pdfjs.getDocument(uint8Array).promise;
        //   setNumPages(pdf.numPages);
        };
    
        loadPdfFile();
    }, [file]);

    const handlePageSelection = (pageIndex: number) => {
        if (numTokensSelected >= 3500 && !selectedPages.includes(pageIndex)) {
            showSnackbar("You have reached the token limit, Please deselect a selected page to select this page", 'error', false);
            return;
        }
        setSelectedPages(prevSelectedPages => {
            if (prevSelectedPages.includes(pageIndex)) {
                setNumWordsSelected(prevNumWordsSelected => {
                    return prevNumWordsSelected - tokenInformationMap!.get(pageIndex)!.numWords;
                })
                setNumTokensSelected(prevNumTokensSelected => {
                    return prevNumTokensSelected - tokenInformationMap!.get(pageIndex)!.numTokens;
                })
                return prevSelectedPages.filter(page => page !== pageIndex);
            } else {
                setNumWordsSelected(prevNumWordsSelected => {
                    return prevNumWordsSelected + tokenInformationMap!.get(pageIndex)!.numWords;
                })
                setNumTokensSelected(prevNumTokensSelected => {
                    return prevNumTokensSelected + tokenInformationMap!.get(pageIndex)!.numTokens;
                })
                return [...prevSelectedPages, pageIndex];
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

    const renderPage: RenderPage = (props: RenderPageProps) => (
        <>
            <div
                style={{
                    padding: '0.25rem',
                    position: 'absolute',
                    right: 0,
                    top: 0,
                    transform: 'translate(100%, 0)',
                    zIndex: 1,
                }}
            >
                <FormControlLabel
                    control={
                        <Checkbox 
                            disabled={numTokensSelected >= 13500 && !selectedPages.includes(props.pageIndex + 1)}
                            checked={selectedPages.includes(props.pageIndex + 1)} 
                            onChange={() => handlePageSelection(props.pageIndex + 1)} 
                            name="selectedPage" 
                            classes={{
                                root: classes.blackCheckbox,
                                checked: classes.checked,
                            }}
                        />}
                    label={<span className={classes.blackLabelText}>Analyse</span>}
                />
            </div>
            {props.canvasLayer.children}
            {props.annotationLayer.children}
            {props.textLayer.children}
        </>
    );

    const handleChoosePage = (e: React.ChangeEvent<HTMLInputElement>, pageIndex: number) => {
        handlePageSelection(pageIndex);
    };
    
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
                            condition={numTokensSelected >= 13500 && !selectedPages.includes(props.pageIndex + 1)}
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
                    label={<span className={classes.blackLabelText}>Analyse Page {props.renderPageLabel}?</span>}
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
            <div
                style={{
                    color: 'black',
                    display: 'flex',
                    width: '20vw',
                    textAlign: 'center',
                    justifyContent: 'space-between'
                }}
            >
                {`${numTokensSelected} tokens`}
                <Button onClick={submitForAnalysis} color="primary" variant="contained" style={{padding: 0, fontSize: '12px', marginRight: '5px', backgroundColor: 'rgb(66,66,66)'}}>
                   Submit
                </Button>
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
        <div style={{width: '100%', overflowY: 'hidden'}}>
            {
                fileArray &&
                <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.8.162/build/pdf.worker.min.js">
                    <div
                        style={{
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            display: 'flex',
                            height: '100vh',
                        }}
                    >
                        <div
                            style={{
                                borderRight: '1px solid rgba(0, 0, 0, 0.1)',
                                width: '20%',
                                color: 'black'
                            }}
                        >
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
                    </div>

                </Worker>
            }
        </div>
    )
}

export default PdfViewer