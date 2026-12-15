import type { Presentation } from '../../types.js';
import { useState } from 'react';
import Toolbar from '../Toolbar/Toolbar.js';
import SlideList from '../SlideList/SlideList.js';
import Workspace from '../Workspace/Workspace.js';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay.js';
import styles from './App.module.css';
import { setPreviewMode } from '../../editor.js';
import { useSlideNavigation } from '../../hooks/useSlideNavigation.js';

interface AppProps {
    presentation: Presentation;
}

function App({ presentation }: AppProps) {
    const { selectedSlide, setActiveSlideId, history, previewMode, handleDeleteSlide } =
        useSlideNavigation(presentation);
    const [toolbarContainer, setToolbarContainer] = useState<HTMLDivElement | null>(null);
    if (previewMode) {
        return <PreviewOverlay presentation={presentation} onClose={() => setPreviewMode(false)} />;
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar
                {...history}
                toolsRef={setToolbarContainer}
                presentation={presentation}
                currentSlideId={selectedSlide?.id}
                onSelectSlide={setActiveSlideId}
                onDeleteSlide={handleDeleteSlide}
            />
            <div className={styles.mainArea}>
                <SlideList
                    presentation={presentation}
                    selectedSlideId={selectedSlide?.id}
                    onSelectSlide={setActiveSlideId}
                    onDeleteSlide={handleDeleteSlide}
                />
                {selectedSlide ? (
                    <Workspace
                        toolbarContainer={toolbarContainer}
                        key={selectedSlide.id}
                        slide={selectedSlide}
                    />
                ) : (
                    <div className={styles.empty}>Добавьте слайд с помощью кнопки «+» справа</div>
                )}
            </div>
        </div>
    );
}

export default App;
