import JsonFiles from '../JsonFiles/JsonFiles.js';
import ImageUpload from '../ImageUpload/ImageUpload.js';
import Button from '../Button/Button.js';
import IconButton from '../IconButton/IconButton.js';
import { useToolbar } from '../../hooks/useToolbar.js';
import type { usePresentations } from '../../hooks/usePresentations.js';
import TextInput from '../TextInput/TextInput.js';
import styles from './Toolbar.module.css';
import type { Presentation } from '../../types.js';
import type { User } from '../../services/auth.js';

type ToolbarProps = {
    files: ReturnType<typeof usePresentations>;
    user: User;
    onLogout: () => void;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    toolsRef: React.Ref<HTMLDivElement>;
    presentation: Presentation;
    currentSlideId: string | undefined;
    onDeleteSlide: (id: string) => void;
};

function Toolbar({
    files,
    user,
    onLogout,
    toolsRef,
    presentation,
    currentSlideId,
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
        handlePreview,
        handleUpload,
        exportToPdf,
        isExporting,
        slide,
    } = useToolbar(presentation, currentSlideId);

    return (
        <>
            <header className={styles.header}>
                <Button
                    className={styles.library}
                    onClick={files.showLibrary}
                    disabled={files.saving || isEditing}
                >
                    Мои презентации
                </Button>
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
                    <div className={styles.document}>
                        <h1>{presentation.name}</h1>
                        <span className={styles.status} role="status">
                            {files.status}
                        </span>
                    </div>
                )}
                {files.saveFailed && (
                    <Button className={styles.retry} onClick={files.save}>
                        Повторить
                    </Button>
                )}
                <span className={styles.counter}>
                    {presentation.slides.findIndex((item) => item.id === currentSlideId) + 1} /{' '}
                    {presentation.slides.length}
                </span>
                <span className={styles.email}>{user.email}</span>
                <Button className={styles.logout} onClick={onLogout} disabled={files.saving}>
                    Выйти
                </Button>
            </header>
            <div className={styles.toolbar}>
                <IconButton
                    icon="play"
                    label="Показать презентацию"
                    onClick={handlePreview}
                    disabled={!slide || isExporting}
                />
                <IconButton
                    icon="pdf"
                    label={isExporting ? 'Создаётся PDF…' : 'Экспорт PDF'}
                    onClick={() => exportToPdf(presentation)}
                    disabled={!slide || isExporting}
                />
                <IconButton
                    icon="save"
                    label="Сохранить презентацию"
                    onClick={files.save}
                    disabled={files.saving || isEditing}
                />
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
                <JsonFiles presentation={presentation} disabled={files.saving || isEditing} />
                <div ref={toolsRef} className={styles.tools} />
            </div>
        </>
    );
}

export default Toolbar;
