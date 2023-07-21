import React, { useState, useEffect } from 'react'
import { DropzoneArea } from 'material-ui-dropzone';
import extractTextFromPDF from '../utils/extractTextFromPDF';
import Button from '@material-ui/core/Button';
import { firestore, functions, auth } from '../firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

const Upload = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isDropZoneMounted, setIsDropZoneMounted] = useState<boolean>(true);

  useEffect(() => {
    if (files.length > 0) {
        extractTextFromPDF(files[0]);
    }
  }, [files]);

  const onSubmit = async () => {
    if (files.length === 0) {
        return;
    }
    
    for (const file of files) {
        const pdfText = await extractTextFromPDF(file);
        const startCaseStudyAnalysis = await httpsCallable(functions, 'startCaseStudyAnalysis')({
            userId: auth.currentUser?.uid,
            content: pdfText
        })
        console.log(startCaseStudyAnalysis);
        break;
    }
  };

  const onClear = () => {
    setFiles([]);
    setIsDropZoneMounted(false);
    setTimeout(() => {
        setIsDropZoneMounted(true);
    }, 1)
  }

  return (
    <div style={{marginLeft: '200px', width: 'calc(100% - 230px)', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <div style={{width: '50%'}}>
            {
                isDropZoneMounted &&
                <DropzoneArea
                    onChange={setFiles}
                    dropzoneText='Drag and drop cases'
                    showFileNames
                    clearOnUnmount={true}
                />
            }
            <div style={{display: 'flex', justifyContent: 'center', marginTop: '10px'}}>
                <Button 
                    variant="contained" 
                    style={{marginRight: '5px' }} 
                    onClick={onSubmit}
                >
                    Submit
                </Button>
                <Button 
                    disabled={files.length === 0} 
                    variant="contained" 
                    color="primary" 
                    style={{marginLeft: '5px' }}
                    onClick={onClear}
                >
                    Clear
                </Button>
            </div>
        </div>
    </div>
  )
}

export default Upload