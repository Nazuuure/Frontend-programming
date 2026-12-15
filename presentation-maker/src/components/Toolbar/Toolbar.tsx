import type { Presentation } from '../../types.js';
import IconButton from './IconButton.js';
import styles from './Toolbar.module.css';
import SlideProperties from '../SlideProperties/SlideProperties.js';

import { useState, useRef } from 'react';
import { dispatch, setPreviewMode, getState } from '../../editor.js';
import { updatePresentationName, addSlide } from '../../types.js';
import { 
  dispatchSetSlideBackgroundColor, 
  dispatchSetSlideBackgroundImage,
  dispatchAddTextObject,
  dispatchAddImageObject
} from '../../functions/dispatchFunctions.js'; 
import { savePresentationToLocalStorage } from '../../utils/storage.js';

type ToolBarProps = {
    presentation: Presentation;
    currentSlideId: string | undefined;
    onSelectSlide: (id: string) => void;
    onDeleteSlide: (id: string) => void;
}

function ToolBar({ presentation, currentSlideId, onSelectSlide, onDeleteSlide }: ToolBarProps) {
  const slide = presentation.slides.find((slide) => slide.id === currentSlideId);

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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !currentSlideId) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = () => {
      const base64String = reader.result as string;
      const img = new Image();
      img.src = base64String;
      
      img.onload = () => {
        const MAX_SIZE = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }

        dispatch(dispatchAddImageObject, {
          slideId: currentSlideId,
          imageUrl: base64String,
          size: {
            width: width,
            height: height
          },
          coordinates: {
            x: 10,
            y: 10
          }
        });
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      };
    };
  };

  const handleOpenRename = () => {
    setName(presentation.name);
    setIsEditing(!isEditing);
  };

  const handleSaveName = () => {
    if (name.trim()) {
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
        <IconButton icon="play" label="Показать презентацию" onClick={() => setPreviewMode(true)} disabled={!slide} />
        <IconButton icon="save" label="Сохранить презентацию" onClick={handleSavePresentation} />
        <IconButton icon="rename" label="Переименовать презентацию" onClick={handleOpenRename} />
        <hr />
        <IconButton icon="add" label="Добавить слайд" onClick={handleAddSlide} />
        <IconButton icon="remove" label="Удалить слайд" disabled={!slide} onClick={() => slide && onDeleteSlide(slide.id)} />
        <hr />
        <IconButton icon="text" label="Добавить текст" disabled={!slide} onClick={handleAddText} />
        <IconButton icon="image" label="Добавить изображение" disabled={!slide} onClick={handleTriggerFileInput} />
        <input hidden type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" />
        {slide && (
          <SlideProperties
            slide={slide}
            onColorChange={color => dispatch(dispatchSetSlideBackgroundColor, { slideId: slide.id, color })}
            onImageChange={imageUrl => dispatch(dispatchSetSlideBackgroundImage, { slideId: slide.id, imageUrl })}
          />
        )}
      </aside>
    </>
  );
}

export default ToolBar;
