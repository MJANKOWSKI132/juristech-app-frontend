import React, { ReactNode } from 'react'
import { DropzoneArea, DropzoneAreaProps } from 'material-ui-dropzone';
import { Theme, makeStyles } from '@material-ui/core';

interface UploadProps {
    setFile: (file: File) => void;
    dropFileText: string;
    paddingHorizontal: string;
    infoNode: ReactNode;
    disabled: boolean;
    scale: boolean;
}

const useStyles = makeStyles((theme: Theme) => ({
    root: {
        borderRadius: theme.spacing(2)
    },
    disabled: {
        opacity: 0.5,
        pointerEvents: 'none',
        border: '2px dashed red',
        color: 'red'
    },
    scaleAnimation: {
        animation: '$scaleEffect 0.5s ease-in-out',
    },
    '@keyframes scaleEffect': {
        '0%': {
            transform: 'scale(1)', // start from the original size
        },
        '50%': {
            transform: 'scale(1.1)', // scale up at the mid-point
        },
        '100%': {
            transform: 'scale(1)', // return to the original size
        },
    }
}));

const Upload: React.FC<UploadProps & DropzoneAreaProps> = ({ setFile, dropFileText, paddingHorizontal, infoNode, disabled, scale, ...rest }) => {
    const classes = useStyles();
    const onProceed = (files: File[]) => setFile(files[0]);
    
    return (
        <div style={{width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <div style={{ width: '80vw', paddingLeft: paddingHorizontal , paddingRight: paddingHorizontal }}>
                <DropzoneArea
                    dropzoneText={dropFileText}
                    dropzoneProps={{
                        disabled
                    }}
                    classes={{
                        root: `${classes.root} ${disabled ? classes.disabled : ''} ${scale ? classes.scaleAnimation : ''}`
                    }}
                    showFileNames
                    clearOnUnmount={true}
                    filesLimit={1}
                    onDrop={onProceed}
                    maxFileSize={100000000000}
                    {...rest}
                />
                {infoNode}
            </div>
        </div>
    )
}

export default Upload