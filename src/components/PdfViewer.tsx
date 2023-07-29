import { Box, Button, Tooltip, makeStyles } from '@material-ui/core';
import React, { useState, useEffect } from 'react'
import { Document, Page, pdfjs } from 'react-pdf';
import ZoomInIcon from '@material-ui/icons/ZoomIn';
import ZoomOutIcon from '@material-ui/icons/ZoomOut';

interface PdfViewerProps {
    file: File;
}

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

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

    const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
        setNumPages(numPages);
    };

    useEffect(() => {
        // Load the PDF file and get the number of pages
        const loadPdfFile = async () => {
          const arrayBuffer = await file.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          const pdf = await pdfjs.getDocument(uint8Array).promise;
          setNumPages(pdf.numPages);
        };
    
        loadPdfFile();
    }, [file]);

    const handlePageClick = (pageNumber: number) => {
        setSelectedPages((prevSelected) => {
          if (prevSelected.includes(pageNumber)) {
            return prevSelected.filter((page) => page !== pageNumber);
          } else {
            return [...prevSelected, pageNumber];
          }
        });
    };

    const isPageSelected = (pageNumber: number) => selectedPages.includes(pageNumber);

    const handleZoomIn = () => {
        setZoomLevel((prevZoomLevel) => prevZoomLevel + 0.1);
    };

    const handleZoomOut = () => {
        setZoomLevel((prevZoomLevel) => Math.max(prevZoomLevel - 0.1, 0.1));
    };

    return (
        <div style={{width: '100%', height: '100vh', overflowY: 'auto'}}>
            <Box display="flex" justifyContent="center" margin="1rem">
                <Tooltip title="Zoom In">
                    <ZoomInIcon className={classes.zoomIcon} onClick={handleZoomIn} />
                </Tooltip>
                <Tooltip title="Zoom In">
                    <ZoomOutIcon className={classes.zoomIcon} onClick={handleZoomOut} />
                </Tooltip>
            </Box>
            <Box width="100%" display="flex" justifyContent="center" alignItems="center">
                <Box width="80%" maxWidth="1200px" margin="0 auto">
                    <Document file={file} onLoadSuccess={onDocumentLoadSuccess}>
                        {Array.from({ length: numPages || 0 }, (_, index) => (
                            <Page
                                key={`page_${index + 1}`}
                                pageNumber={index + 1}
                                onClick={() => handlePageClick(index + 1)}
                                scale={zoomLevel}
                            />
                        ))}
                    </Document>
                </Box>
            </Box>
        </div>
    )
}

export default PdfViewer