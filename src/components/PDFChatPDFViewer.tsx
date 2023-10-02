import React, { useEffect, ReactElement, useState } from 'react'
import { SpecialZoomLevel, Viewer, Worker } from '@react-pdf-viewer/core';
import { ToolbarProps, defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import type { ToolbarSlot, TransformToolbarSlot } from '@react-pdf-viewer/toolbar';
import { thumbnailPlugin } from '@react-pdf-viewer/thumbnail';
import '../index.css';
import useReadingIndicatorPlugin from './readingIndicatorPlugin';
import JumpToPagePlugin from './JumpToPagePlugin';

interface PDFChatPDFViewerProps {
    file: File;
    goToPage: number;
}

const PDFChatPDFViewer: React.FC<PDFChatPDFViewerProps> = ({ 
    file,
    goToPage
}) => {
    const [fileArray, setFileArray] = useState<Uint8Array | null>(null);

    const loadPDFFile = async (file: File) => {
        if (!file)
            return;
        const arrayBuffer = await file.arrayBuffer();
        const fa = new Uint8Array(arrayBuffer);
        setFileArray(fa);
    }

    useEffect(() => {
        loadPDFFile(file);
    }, [file])
    
    useEffect(() => {
        if (goToPage === -1)
            return;
        jumpToPage(goToPage);
    }, [goToPage])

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
                    width: '100%',
                }}
            >
                <ReadingIndicator />
            </div>
        </>
    ), []);

    const defaultLayoutPluginInstance = defaultLayoutPlugin({
        renderToolbar,
        sidebarTabs: defaultTabs => [defaultTabs[0]]
    });

    const { renderDefaultToolbar } = defaultLayoutPluginInstance.toolbarPluginInstance;
    const thumbnailPluginInstance = thumbnailPlugin();

    const jumpToPagePluginInstance = JumpToPagePlugin();
    const { jumpToPage } = jumpToPagePluginInstance;

    return (
        <div style={{width: '100%', height: '100%', overflowY: 'hidden'}}>
            {
                fileArray &&
                <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.8.162/build/pdf.worker.min.js">
                    <div
                        style={{
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            display: 'flex',
                            height: 'calc(100vh - 64px)',
                        }}
                    >
                        <div
                            style={{
                                flex: 1,
                                overflow: 'hidden',
                            }}
                        >
                            <Viewer
                                fileUrl={fileArray!}
                                plugins={[thumbnailPluginInstance, defaultLayoutPluginInstance, readingIndicatorPluginInstance, jumpToPagePluginInstance]}
                                defaultScale={SpecialZoomLevel.PageWidth}
                            />
                        </div>
                    </div>

                </Worker>
            }
        </div>
    )
}

export default PDFChatPDFViewer;