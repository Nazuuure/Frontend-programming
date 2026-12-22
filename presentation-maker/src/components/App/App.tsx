import { useState } from 'react';
import { useSelector } from 'react-redux';
import Button from '../Button/Button.js';
import Toolbar from '../Toolbar/Toolbar.js';
import SlideList from '../SlideList/SlideList.js';
import Workspace from '../Workspace/Workspace.js';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay.js';
import PresentationLibrary from '../PresentationLibrary/PresentationLibrary.js';
import styles from './App.module.css';
import { useAppDispatch } from '../../hooks/useAppDispatch.js';
import { useHistoryUI } from '../../hooks/useHistoryUI.js';
import { useSession } from '../../hooks/useSession.js';
import { usePresentations } from '../../hooks/usePresentations.js';
import { useSlideNavigation } from '../../hooks/useSlideNavigation.js';
import { selectIsPreviewMode, selectPresentation } from '../../store/selectors.js';
import { setPreviewMode } from '../../store/slices/presentationSlice.js';

function App({ token }: { token: string }) {
    const { user, error, logout } = useSession(token);
    const presentation = useSelector(selectPresentation);
    const files = usePresentations(user?.id, presentation);
    const isPreviewMode = useSelector(selectIsPreviewMode);
    const dispatch = useAppDispatch();
    const shortcutsDisabled = isPreviewMode || files.libraryOpen;
    const history = useHistoryUI(shortcutsDisabled);
    const { selectedSlide, handleSelectSlide, handleDeleteSlide } = useSlideNavigation(
        presentation,
        shortcutsDisabled,
    );
    const [toolbarContainer, setToolbarContainer] = useState<HTMLDivElement | null>(null);

    if (error) {
        return (
            <div className={styles.status}>
                <p role="alert">Не удалось проверить сессию. Проверьте подключение к серверу.</p>
                <Button onClick={() => window.location.reload()}>Повторить</Button>
                <Button onClick={logout}>Выйти</Button>
            </div>
        );
    }

    if (!user || !presentation) return <div className={styles.status}>Загрузка…</div>;

    if (isPreviewMode) {
        return <PreviewOverlay presentation={presentation} onClose={() => dispatch(setPreviewMode(false))} />;
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar
                {...history}
                files={files}
                user={user}
                onLogout={() => files.canLeave() && logout()}
                toolsRef={setToolbarContainer}
                presentation={presentation}
                currentSlideId={selectedSlide?.id}
                onDeleteSlide={handleDeleteSlide}
            />
            {files.libraryOpen && <PresentationLibrary files={files} />}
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
