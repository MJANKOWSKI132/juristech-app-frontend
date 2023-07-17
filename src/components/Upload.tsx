import React, { useState, useEffect } from 'react'
import { DropzoneArea } from 'material-ui-dropzone';
import extractTextFromPDF from '../utils/extractTextFromPDF';

const Upload = () => {
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    if (files.length > 0) {
        extractTextFromPDF(files[0]);
    }
  }, [files]);

  return (
    <div style={{width: '100%', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <div style={{width: '50%'}}>
            <DropzoneArea
                onChange={setFiles}
                dropzoneText='Drag and drop case studies here'
                showFileNames
            />
        </div>
    </div>
  )
}

export default Upload