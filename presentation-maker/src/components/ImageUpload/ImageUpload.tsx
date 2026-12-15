import styles from './ImageUpload.module.css';
import IconButton from '../IconButton/IconButton.js';
import { useImageUpload } from '../../hooks/useImageUpload.js';

type ImageUploadProps = {
    icon: 'image' | 'background';
    label: string;
    disabled?: boolean;
    onUpload: (imageUrl: string) => void;
};

export default function ImageUpload({ icon, label, disabled, onUpload }: ImageUploadProps) {
    const { fileInput, handleFileChange, openFile } = useImageUpload(onUpload);

    return (
        <>
            <IconButton icon={icon} label={label} disabled={disabled} onClick={openFile} />
            <input
                className={styles.fileInput}
                type="file"
                ref={fileInput}
                accept="image/*"
                onChange={handleFileChange}
            />
        </>
    );
}
