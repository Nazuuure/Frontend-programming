import type { Presentation } from '../../types.js';
import IconButton from './IconButton.js';
import { usePdfExport } from '../../hooks/usePdfExport.js';
import styles from './Toolbar.module.css';

import { useCallback, useState, useRef } from 'react';
import { dispatch, setPreviewMode, getState } from '../../editor.js';
import { updatePresentationName, addSlide } from '../../types.js';
import { 
  dispatchAddTextObject,
  dispatchAddImageObject
} from '../../functions/dispatchFunctions.js'; 
import { savePresentationToLocalStorage } from '../../utils/storage.js';

type ToolBarProps = {
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    toolsRef: React.Ref<HTMLDivElement>;
    presentation: Presentation;
    currentSlideId: string | undefined;
    onSelectSlide: (id: string) => void;
    onDeleteSlide: (id: string) => void;
}

function ToolBar({
  toolsRef, presentation, currentSlideId, onSelectSlide, onDeleteSlide,
  canUndo, canRedo, onUndo, onRedo,
}: ToolBarProps) {
  const slide = presentation.slides.find((slide) => slide.id === currentSlideId);
  const { exportToPdf, isExporting } = usePdfExport();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(presentation.name);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddText = () => {
    if (!currentSlideId) {
      alert('Сначала выберите или добавьте слайд!');
      return;
    }
    dispatch(dispatchAddTextObject, {
      slideId: currentSlideId,
      options: {
        content: 'Новый текст',
        x: 100,
        y: 100,
        width: 200,
        height: 50,
        fontFamily: 'Arial',
        fontSize: 16,
        fontColor: '#000000'
      }
    });
  };

  const handleTriggerFileInput = () => {
    if (!currentSlideId) {
      alert('Сначала выберите или добавьте слайд!');
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || !currentSlideId) return;

    if (!file.type.startsWith('image/')) {
      alert('Выберите файл изображения.');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => alert('Не удалось прочитать файл.');
    reader.onload = () => {
      const imageUrl = reader.result;
      if (typeof imageUrl !== 'string') return;

      const img = new Image();
      img.onerror = () => alert('Не удалось открыть изображение. Проверьте файл или выберите другой.');
      img.onload = () => {
        dispatch(dispatchAddImageObject, {
          slideId: currentSlideId,
          imageUrl,
          size: { width: 300, height: 200 },
          coordinates: { x: 200, y: 150 },
        });
      };
      img.src = imageUrl;
    };
    reader.readAsDataURL(file);
  }, [currentSlideId]);

  const handleOpenRename = () => {
    setName(presentation.name);
    setIsEditing(!isEditing);
  };

  const handleSaveName = () => {
    if (name.trim() && name.trim() !== presentation.name) {
      dispatch(updatePresentationName, name.trim());
    }
    setIsEditing(false);
  };

  const handleAddSlide = () => {
    dispatch(addSlide);
    const updatedPresentation = getState();
    if (updatedPresentation && updatedPresentation.slides.length > 0) {
      const newSlide = updatedPresentation.slides[updatedPresentation.slides.length - 1];
      onSelectSlide(newSlide.id);
    }
  };

  const handleSavePresentation = () => {
    savePresentationToLocalStorage(presentation);
    alert('Презентация успешно сохранена!');
  };

  return (
    <>
      <header className={styles.header}>
        {isEditing ? (
          <>
            <input autoFocus aria-label="Название презентации" value={name}
              onChange={event => setName(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') handleSaveName();
                if (event.key === 'Escape') setIsEditing(false);
              }}
            />
            <IconButton icon="check" label="Сохранить название" onClick={handleSaveName} />
            <IconButton icon="cancel" label="Отменить" onClick={() => setIsEditing(false)} />
          </>
        ) : <h1>{presentation.name}</h1>}
        <span className={styles.counter}>
          {presentation.slides.findIndex(item => item.id === currentSlideId) + 1} / {presentation.slides.length}
        </span>
      </header>
      <aside className={styles.toolbar} aria-label="Инструменты редактора">
        <IconButton icon="play" label="Показать презентацию" onClick={() => setPreviewMode(true)} disabled={!slide || isExporting} />
        <IconButton icon="pdf" label={isExporting ? 'Создаётся PDF…' : 'Экспорт PDF'}
          onClick={() => exportToPdf(presentation)} disabled={!slide || isExporting} />
        <IconButton icon="save" label="Сохранить презентацию" onClick={handleSavePresentation} />
        <IconButton icon="rename" label="Переименовать презентацию" onClick={handleOpenRename} />
        <IconButton icon="undo" label="Отменить (Ctrl+Z)" onClick={onUndo} disabled={!canUndo} />
        <IconButton icon="redo" label="Повторить (Ctrl+Y)" onClick={onRedo} disabled={!canRedo} />
        <hr />
        <IconButton icon="add" label="Добавить слайд" onClick={handleAddSlide} />
        <IconButton icon="remove" label="Удалить слайд" disabled={!slide} onClick={() => slide && onDeleteSlide(slide.id)} />
        <hr />
        <IconButton icon="text" label="Добавить текст" disabled={!slide} onClick={handleAddText} />
        <IconButton icon="image" label="Добавить изображение" disabled={!slide} onClick={handleTriggerFileInput} />
        <input hidden type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" />
        <div ref={toolsRef} className={styles.tools} />
      </aside>
    </>
  );
}

export default ToolBar;
