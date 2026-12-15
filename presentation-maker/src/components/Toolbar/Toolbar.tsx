import ImageUpload from '../ImageUpload/ImageUpload.js';
import IconButton from '../IconButton/IconButton.js';
import { useToolbar } from '../../hooks/useToolbar.js';
import { setPreviewMode } from '../../editor.js';
import TextInput from '../TextInput/TextInput.js';
import styles from './Toolbar.module.css';
import type { Presentation } from '../../types.js';

type ToolbarProps = {
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    toolsRef: React.Ref<HTMLDivElement>;
    presentation: Presentation;
    currentSlideId: string | undefined;
    onSelectSlide: (id: string) => void;
    onDeleteSlide: (id: string) => void;
};

function Toolbar({
    toolsRef,
    presentation,
    currentSlideId,
    onSelectSlide,
    onDeleteSlide,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
}: ToolbarProps) {
    const {
        isEditing,
        name,
        setName,
        setIsEditing,
        handleOpenRename,
        handleSaveName,
        handleAddText,
        handleAddSlide,
        handleSavePresentation,
        handleUpload,
        exportToPdf,
        isExporting,
        slide,
    } = useToolbar(presentation, currentSlideId, onSelectSlide);

    return (
        <>
            <header className={styles.header}>
                {isEditing ? (
                    <>
                        <TextInput
                            autoFocus
                            title="Название презентации"
                            value={name}
                            onChange={setName}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') handleSaveName();
                                if (event.key === 'Escape') setIsEditing(false);
                            }}
                        />
                        <IconButton icon="check" label="Сохранить название" onClick={handleSaveName} />
                        <IconButton icon="cancel" label="Отменить" onClick={() => setIsEditing(false)} />
                    </>
                ) : (
                    <h1>{presentation.name}</h1>
                )}
                <span className={styles.counter}>
                    {presentation.slides.findIndex((item) => item.id === currentSlideId) + 1} /{' '}
                    {presentation.slides.length}
                </span>
            </header>
            <div className={styles.toolbar}>
                <IconButton
                    icon="play"
                    label="Показать презентацию"
                    onClick={() => setPreviewMode(true)}
                    disabled={!slide || isExporting}
                />
                <IconButton
                    icon="pdf"
                    label={isExporting ? 'Создаётся PDF…' : 'Экспорт PDF'}
                    onClick={() => exportToPdf(presentation)}
                    disabled={!slide || isExporting}
                />
                <IconButton icon="save" label="Сохранить презентацию" onClick={handleSavePresentation} />
                <IconButton icon="rename" label="Переименовать презентацию" onClick={handleOpenRename} />
                <IconButton icon="undo" label="Отменить (Ctrl+Z)" onClick={onUndo} disabled={!canUndo} />
                <IconButton icon="redo" label="Повторить (Ctrl+Y)" onClick={onRedo} disabled={!canRedo} />
                <hr />
                <IconButton icon="add" label="Добавить слайд" onClick={handleAddSlide} />
                <IconButton
                    icon="remove"
                    label="Удалить слайд"
                    disabled={!slide}
                    onClick={() => slide && onDeleteSlide(slide.id)}
                />
                <hr />
                <IconButton icon="text" label="Добавить текст" disabled={!slide} onClick={handleAddText} />
                <ImageUpload
                    icon="image"
                    label="Добавить изображение"
                    disabled={!slide}
                    onUpload={handleUpload}
                />
                <div ref={toolsRef} className={styles.tools} />
            </div>
        </>
    );
}

export default Toolbar;
