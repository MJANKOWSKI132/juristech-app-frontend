import { Box, Button, Tooltip, makeStyles } from '@material-ui/core';
import React, { useState, useEffect } from 'react'
// import { Document, Page, pdfjs } from 'react-pdf';
import ZoomInIcon from '@material-ui/icons/ZoomIn';
import ZoomOutIcon from '@material-ui/icons/ZoomOut';
import NavigateNextIcon from '@material-ui/icons/NavigateNext';
import NavigateBeforeIcon from '@material-ui/icons/NavigateBefore';
import { RenderPageProps, Viewer, Worker } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import { pageNavigationPlugin } from '@react-pdf-viewer/page-navigation';

interface PdfViewerProps {
    file: File;
}

const useStyles = makeStyles({
    zoomIcon: {
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.6,
        transition: '0.4s'
      },
    }
});

const PdfViewer: React.FC<PdfViewerProps> = ({ file }) => {
    const [numPages, setNumPages] = useState<number | null>(null);
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [zoomLevel, setZoomLevel] = useState<number>(1);
    const classes = useStyles();
    const [currentPageNumber, setCurrentPageNumber] = useState(1);
    const [fileArray, setFileArray] = useState<Uint8Array>();

    const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
        setNumPages(numPages);
    };

    useEffect(() => {
        // Load the PDF file and get the number of pages
        const loadPdfFile = async () => {
          const arrayBuffer = await file.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          setFileArray(uint8Array)
        //   const pdf = await pdfjs.getDocument(uint8Array).promise;
        //   setNumPages(pdf.numPages);
        };
    
        loadPdfFile();
    }, [file]);

    const handlePageSelection = (pageNumber: number) => {
        setSelectedPages((prevSelected) => {
            if (prevSelected.includes(pageNumber)) {
                return prevSelected.filter((page) => page !== pageNumber);
            } else {
                return [...prevSelected, pageNumber];
            }
        });
    };

    // const handleZoomIn = () => {
    //     setZoomLevel((prevZoomLevel) => prevZoomLevel + 0.1);
    // };

    // const handleZoomOut = () => {
    //     setZoomLevel((prevZoomLevel) => Math.max(prevZoomLevel - 0.1, 0.1));
    // };

    // const handleNextPage = () => {
    //     if (currentPageNumber === numPages)
    //         return;
    //     setCurrentPageNumber(prev => prev + 1);
    // }

    // const handlePrevPage = () => {
    //     if (currentPageNumber === 1)
    //         return;
    //     setCurrentPageNumber(prev => prev - 1);
    // }

    const defaultLayoutPluginInstance = defaultLayoutPlugin();
    const pageNavigationPluginInstance = pageNavigationPlugin();

    return (
        <div style={{width: '100%', overflowY: 'hidden'}}>
            {
                fileArray &&
                <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.8.162/build/pdf.worker.min.js">
                    <Viewer
                        fileUrl={fileArray}
                        plugins={[
                            defaultLayoutPluginInstance,
                            pageNavigationPluginInstance
                        ]}
                    />
                </Worker>
            }
        </div>
    )
}

export default PdfViewer