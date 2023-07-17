import React from 'react'
import { DropzoneArea } from 'material-ui-dropzone';

const Upload = () => {
  return (
    <div style={{width: '100%', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <div style={{width: '50%'}}>
            <DropzoneArea
                onChange={(files) => console.log('Files:', files)}
                dropzoneText='Drag and drop case studies here'
                showFileNames
            />
        </div>
    </div>
  )
}

export default Upload