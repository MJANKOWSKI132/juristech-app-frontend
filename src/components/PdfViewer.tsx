import { Checkbox, FormControlLabel,  Typography,  makeStyles } from '@material-ui/core';
import React, { useState, useEffect, ReactElement, useRef } from 'react'
import { SpecialZoomLevel, Viewer, Worker } from '@react-pdf-viewer/core';
import { ToolbarProps, defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import type { ToolbarSlot, TransformToolbarSlot } from '@react-pdf-viewer/toolbar';
import type { RenderThumbnailItemProps } from '@react-pdf-viewer/thumbnail';
import { thumbnailPlugin } from '@react-pdf-viewer/thumbnail';
import '../index.css';
import ConditionalTooltip from './ConditionalTooltip';
import showSnackbar from '../utils/show-snackbar';
import useReadingIndicatorPlugin from './readingIndicatorPlugin';
import LinearProgressWithLabel from './LinearProgressWithLabel';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { Actions } from '../types';
import { loadPdfFile } from '../actions/load-pdf-file.action';
import { ZoomInOutlined } from '@material-ui/icons';
import { IPrompt } from '../models/prompt';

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
    checked: {}
});

interface PdfViewerProps {
    file: File;
    prefixWord: string;
    prompts: IPrompt[];
}

const PdfViewer: React.FC<PdfViewerProps> = ({ 
    file, 
    prefixWord,
    prompts
}) => {
    const classes = useStyles();
    const dispatch = useDispatch();
    const { 
        pageToSelectionMap,
        currentSelectedIndex,
        tokenInformationMap,
        fileArray,
        activeStep: currActiveStep
    } = useSelector((state: RootState) => state.pdfViewer);

    const [isDragging, setIsDragging] = useState(false);
    const thumbnailRefs = useRef<HTMLDivElement[]>([]);
    const thumbnailParentRef = useRef<HTMLDivElement | null>(null);
    const [prevSelectedPageIndex, setPrevSelectedPageIndex] = useState(-1);

    useEffect(() => {    
        dispatch<any>(loadPdfFile(file));

        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    const handlePageSelection = (pageIndex: number) => {
        if (currActiveStep === 2 && (!prompts || prompts.length === 0)) {
            showSnackbar('Please add some custom prompts before selecting PDF pages', 'error', false, 3000);
            return;
        }
        const {
            selectedPages,
            numTokensSelected
        } = pageToSelectionMap[currentSelectedIndex];
        // if (isDragging && selectedPages.includes(pageIndex))
        //     return;
        if (numTokensSelected + tokenInformationMap!.get(pageIndex)!.numTokens > 13500 && !selectedPages.includes(pageIndex)) {
            showSnackbar("You have reached the token limit, Please deselect a selected page to select this page", 'error', false);
            return;
        }
        dispatch({
            type: 'PAGE_SELECTION',
            pageIndex
        } as Actions)
    }
    
    const handleMouseUp = () => setIsDragging(false);

    async function sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    const renderThumbnailItem = (props: RenderThumbnailItemProps) => (
        <div
            key={props.pageIndex}
            className="custom-thumbnail-item"
            data-testid={`thumbnail-${props.pageIndex}`}
            style={{
                backgroundColor: props.pageIndex === props.currentPage ? 'rgb(142,142,142)' : '#fff',
                cursor: isDragging ? 'grab' : 'pointer',
                padding: '0.5rem',
                width: '100%',
            }}
            onMouseEnter={async e => {
                if (isDragging) {
                    e.preventDefault();
                    e.stopPropagation();
                    handlePageSelection(props.pageIndex + 1)
                    if (prevSelectedPageIndex !== -1) {
                        handlePageSelection(prevSelectedPageIndex + 1);
                        setPrevSelectedPageIndex(-1);
                    }
                    const thumbnailContainer = thumbnailParentRef.current;
                    const thumbnail = thumbnailRefs.current[props.pageIndex];

                    if (thumbnail && thumbnailContainer) {
                        thumbnail.scrollIntoView({
                            block: "nearest",
                            behavior: 'smooth'
                        });

                        await sleep(250);

                        const thumbnailTop = thumbnail.getBoundingClientRect().top;
                        const containerTop = thumbnailContainer.getBoundingClientRect().top;
        
                        if (thumbnailTop - containerTop < thumbnailContainer.clientHeight / 2) {
                            thumbnailContainer.scrollTop -= thumbnail.clientHeight / 4;
                        } else {
                            thumbnailContainer.scrollTop += thumbnail.clientHeight / 4; 
                        }
                    }
                }
            }}
            onMouseDown={e => {
                e.stopPropagation();
                e.preventDefault();
                if (!isDragging) {
                    setIsDragging(true);
                    setPrevSelectedPageIndex(props.pageIndex);
                }
            }}
            onMouseUp={e => {
                e.stopPropagation();
                setIsDragging(false);
                setPrevSelectedPageIndex(-1);
            }}
            ref={el => {
                if (!el || !el.parentNode)
                    return;
                thumbnailRefs.current[props.pageIndex] = el.parentNode as HTMLDivElement;
            }}
        >
            <div style={{color: 'black'}}>
                {props.renderPageLabel}
            </div>
            <div style={{ marginBottom: '0.5rem' }} onClick={props.onJumpToPage}>
                {props.renderPageThumbnail}
            </div>
            <div
                style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    display: 'flex',
                    margin: '0 auto',
                    width: '200px',
                }}
            >
                <FormControlLabel
                    control={
                        <ConditionalTooltip 
                            key={props.pageIndex}
                            condition={pageToSelectionMap[currentSelectedIndex]?.numTokensSelected + (tokenInformationMap?.get(props.pageIndex)?.numTokens || 0) > 13500 && !pageToSelectionMap[currentSelectedIndex]?.selectedPages.includes(props.pageIndex + 1)}
                            title="You have reached the word limit"
                        >
                            <Checkbox 
                                checked={pageToSelectionMap[currentSelectedIndex]?.selectedPages.includes(props.pageIndex + 1)} 
                                name="selectedPage" 
                                onChange={() => handlePageSelection(props.pageIndex + 1)}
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
        sidebarTabs: _ => []
    });

    const { renderDefaultToolbar } = defaultLayoutPluginInstance.toolbarPluginInstance;
    const thumbnailPluginInstance = thumbnailPlugin();
    const { Thumbnails } = thumbnailPluginInstance;

    const { darkMode } = useSelector((state: RootState) => state.theme)

    return (
        <div style={{width: '100%', height: '100%', overflowY: 'hidden'}}>
            {
                fileArray ?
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
                                display: 'flex',
                                flexDirection: 'column',
                                width: '200px'
                            }}
                        >
                            <div
                                style={{
                                    color: 'black',
                                    minHeight: '50px'
                                }}
                            >
                                <Typography
                                    style={{
                                        color: darkMode ? 'white' : 'black',
                                        textAlign: 'center'
                                    }}
                                >
                                    {`${pageToSelectionMap[currentSelectedIndex].numWordsSelected ? (pageToSelectionMap[currentSelectedIndex].numWordsSelected) : 0} words selected`}
                                </Typography>
                                <LinearProgressWithLabel value={Math.round(pageToSelectionMap[currentSelectedIndex] ? (pageToSelectionMap[currentSelectedIndex].numTokensSelected / 135) : 0)} />
                            </div>
                            <div
                                ref={el => {
                                    thumbnailParentRef.current = el?.childNodes[0].childNodes[0] as HTMLDivElement;
                                }}
                                style={{
                                    overflowY: 'auto'
                                }}
                            >
                                <Thumbnails renderThumbnailItem={renderThumbnailItem} />
                            </div>
                        </div>
                        <div
                            style={{
                                flex: 1,
                                overflow: 'hidden',
                            }}
                        >
                            <Viewer
                                fileUrl={fileArray!}
                                plugins={[thumbnailPluginInstance, defaultLayoutPluginInstance, readingIndicatorPluginInstance]}
                                defaultScale={SpecialZoomLevel.PageWidth}
                            />
                        </div>
                    </div>

                </Worker>
                : 
                <div style={{ height: 'calc(100vh - 135px)' }}>

                </div>
            }
        </div>
    )
}

export default PdfViewer