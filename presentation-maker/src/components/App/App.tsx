import { useState } from 'react';
import { useSelector } from 'react-redux';
import Toolbar from '../Toolbar/Toolbar.js';
import SlideList from '../SlideList/SlideList.js';
import Workspace from '../Workspace/Workspace.js';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay.js';
import styles from './App.module.css';
import { useAppDispatch } from '../../hooks/useAppDispatch.js';
import { useHistoryUI } from '../../hooks/useHistoryUI.js';
import { useSlideNavigation } from '../../hooks/useSlideNavigation.js';
import type { RootState } from '../../store/index.js';
import { setPreviewMode } from '../../store/slices/presentationSlice.js';

function App() {
    const presentation = useSelector((state: RootState) => state.presentation.presentation);
    const isPreviewMode = useSelector((state: RootState) => state.presentation.isPreviewMode);
    const dispatch = useAppDispatch();
    const history = useHistoryUI(isPreviewMode);
    const { selectedSlide, handleSelectSlide, handleDeleteSlide } = useSlideNavigation(
        presentation,
        isPreviewMode,
    );
    const [toolbarContainer, setToolbarContainer] = useState<HTMLDivElement | null>(null);
    if (!presentation) return <div>Загрузка...</div>;

    if (isPreviewMode) {
        return <PreviewOverlay presentation={presentation} onClose={() => dispatch(setPreviewMode(false))} />;
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar
                {...history}
                toolsRef={setToolbarContainer}
                presentation={presentation}
                currentSlideId={selectedSlide?.id}
                onDeleteSlide={handleDeleteSlide}
            />
            <div className={styles.mainArea}>
                <SlideList
                    presentation={presentation}
                    selectedSlideId={selectedSlide?.id}
                    onSelectSlide={handleSelectSlide}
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
