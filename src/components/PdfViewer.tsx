import { Button, Checkbox, FormControlLabel,  makeStyles } from '@material-ui/core';
import React, { useState, useEffect, ReactElement } from 'react'
import { RenderPage, RenderPageProps, Viewer, Worker } from '@react-pdf-viewer/core';
import { ToolbarProps, defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import { pageNavigationPlugin } from '@react-pdf-viewer/page-navigation';
import extractTextFromPDF from '../utils/extractTextFromPDF';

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

const PdfViewer: React.FC<PdfViewerProps> = ({ file }) => {
    const classes = useStyles();
    const [fileArray, setFileArray] = useState<Uint8Array>();
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [pageTextMap, setPageTextMap] = useState<Map<number, string>>();
    const [numWordsSelected, setNumWordsSelected] = useState(0);

    useEffect(() => {
        // Load the PDF file and get the number of pages
        const loadPdfFile = async () => {
          const arrayBuffer = await file.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          setFileArray(uint8Array)
          const map = await extractTextFromPDF(new Uint8Array(await file.arrayBuffer()));
          setPageTextMap(map);
        //   const pdf = await pdfjs.getDocument(uint8Array).promise;
        //   setNumPages(pdf.numPages);
        };
    
        loadPdfFile();
    }, [file]);

    const handlePageSelection = (pageIndex: number) => {
        setSelectedPages(prevSelectedPages => {
            let newSelected = [] as number[];
            if (prevSelectedPages.includes(pageIndex)) {
                newSelected = prevSelectedPages.filter(page => page !== pageIndex);
            } else {
                newSelected = [...prevSelectedPages, pageIndex];
            }
            let currentSum = 0;
            newSelected.forEach(idx => {
                if (pageTextMap && pageTextMap.get(idx))
                    currentSum += pageTextMap.get(idx)!.split(' ').length;
            })
            setNumWordsSelected(currentSum);
            return newSelected;
        })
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
    
    const renderToolbar = (Toolbar: (props: ToolbarProps) => ReactElement) => (
        <>
            <Toolbar />
            <div
                style={{
                    color: 'black',
                    display: 'flex',
                    width: '15vw',
                    textAlign: 'center',
                    justifyContent: 'space-between'
                }}
            >
                {`${numWordsSelected} words`}
                <Button color="primary" variant="contained" style={{padding: 0, fontSize: '12px', marginRight: '5px'}}>
                   Submit
                </Button>
            </div>
        </>
    );

    const defaultLayoutPluginInstance = defaultLayoutPlugin({
        renderToolbar
    });
    
    return (
        <div style={{width: '100%', overflowY: 'hidden'}}>
            {
                fileArray &&
                <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.8.162/build/pdf.worker.min.js">
                    <Viewer
                        fileUrl={fileArray}
                        plugins={[
                            defaultLayoutPluginInstance
                        ]}
                        renderPage={renderPage}
                        defaultScale={1}
                    />
                </Worker>
            }
        </div>
    )
}

export default PdfViewer