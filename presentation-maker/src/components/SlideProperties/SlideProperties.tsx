import IconButton from '../Toolbar/IconButton.js';
import type { Slide } from '../../types.js'
import { useRef } from 'react'

interface SlidePropertiesProps {
    slide: Slide;
    onColorChange: (newColor: string) => void;
    onImageChange: (base64Str: string) => void;
}


function SlideProperties({ slide, onColorChange, onImageChange }: SlidePropertiesProps) {
  const colorInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (inputElement: React.ChangeEvent<HTMLInputElement>) => {
    const file = inputElement.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onImageChange(reader.result); 
      }
    };
    reader.readAsDataURL(file);
  };

  const currentBackgroundColor = slide.background?.type === 'color' ? slide.background.color : '#ffffff';

  return (
    <>
      <hr />
      <IconButton icon="color" label="Цвет фона" swatch={currentBackgroundColor}
        onClick={() => colorInputRef.current?.click()} />
      <input hidden type="color" ref={colorInputRef} value={currentBackgroundColor}
        onChange={event => onColorChange(event.target.value)} />
      <IconButton icon="background" label="Фоновое изображение"
        onClick={() => fileInputRef.current?.click()} />
      <input hidden type="file" ref={fileInputRef} accept="image/*" onChange={handleImageChange} />
    </>
  );
}

export default SlideProperties;
