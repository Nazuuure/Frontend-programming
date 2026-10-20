import type { Presentation } from '../../types.js';
import Button from '../Button/Button.tsx';
import styles from './Toolbar.module.css';
import SlideProperties from '../SlideProperties/SlideProperties.tsx';
import TextInput from '../TextInput/TextInput.tsx';
import { useState, useEffect, useRef } from 'react'; // Добавили useRef
import { dispatch, setPreviewMode, getState } from '../../editor.js';
import { updatePresentationName, addSlide, removeSlides } from '../../types.js'; 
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
    onSelectSlide: (id: string | undefined) => void;
}

function ToolBar({ presentation, currentSlideId, onSelectSlide }: ToolBarProps) {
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
    if (!file) return;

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

  useEffect(() => {
    setName(presentation.name);
  }, [presentation.name]);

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

  const handleDeleteSlide = () => {
    if (!currentSlideId) return;
    const deletingIndex = presentation.slides.findIndex((s) => s.id === currentSlideId);
    dispatch(removeSlides, [currentSlideId]);
    const updatedPresentation = getState();
    if (!updatedPresentation || updatedPresentation.slides.length === 0) {
      onSelectSlide(undefined);
      return;
    }
    const nextSelectIndex = deletingIndex < updatedPresentation.slides.length 
      ? deletingIndex 
      : updatedPresentation.slides.length - 1;
    const nextSlide = updatedPresentation.slides[nextSelectIndex];
    onSelectSlide(nextSlide?.id);
  };

  const handleSavePresentation = () => {
    savePresentationToLocalStorage(presentation);
    alert('Презентация успешно сохранена!');
  };

  return (
      <div className={styles.header}>
        <h2 className={styles.presentation_name}>{presentation.name}</h2>
        <div className={styles.toolbar}>
          <span>PRESENTATION:</span>
          
          <Button onClick={handleSavePresentation}>SAVE</Button>
          
          <div className={styles.rename_wrapper}>
            <Button onClick={handleOpenRename}>RENAME</Button>
            {isEditing && (
              <div className={styles.dropdown_window}>
                <TextInput 
                  value={name} 
                  onChange={setName} 
                  placeholder="Новое название..."
                  className={styles.rename_input}
                />
                <div className={styles.dropdown_actions}>
                  <Button onClick={handleSaveName}>SAVE</Button>
                  <Button onClick={() => setIsEditing(false)}>CANCEL</Button>
                </div>
              </div>
            )}
          </div>
          <Button onClick={() => setPreviewMode(true)}>PREVIEW</Button>
          <Button onClick={handleAddSlide}>ADD SLIDE</Button>
          <Button onClick={handleDeleteSlide}>DEL SLIDE</Button>
          <Button onClick={handleAddText}>ADD TEXT</Button>
          <Button onClick={handleTriggerFileInput}>ADD IMG</Button>
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            style={{ display: 'none' }} 
          />

          {slide ? (
            <SlideProperties
              slide={slide}
              onColorChange={(color) => dispatch(dispatchSetSlideBackgroundColor, { slideId: slide.id, color })} 
              onImageChange={(base64Str) => dispatch(dispatchSetSlideBackgroundImage, { slideId: slide.id, imageUrl: base64Str })}
            />
          ) : (
            <div className={styles.no_slide}>Слайд не выбран</div>
          )}
        </div> 
      </div>
  );
}

export default ToolBar;